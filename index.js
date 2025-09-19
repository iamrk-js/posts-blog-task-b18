
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');   // << add this line
require('dotenv').config();
const Blog = require('./models/Blog');
console.log('MONGO_URI:', process.env.MONGO_URI); // Yeh undefined toh nahi aana chahiye

const app = express();
// app.use(cors());  // we can use on any domain
const corsOptions = {
  // origin: 'http://localhost:4200',
  origin: 'http://127.0.0.1:5500',
  methods: "GET,POST,PUT,DELETE",
  allowedHeaders: ["Content-type", "Authorization"],
}
// app.use(cors(corsOptions));
app.use(cors());
app.use(express.json());

// MongoDB se connect karna
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB Connected')).catch(err => console.log(err));

// Get all blogs
app.get('/blogs', async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single blog by ID
// app.get('/blogs/:id', async (req, res) => {
//   try {
//     const blog = await Blog.findById(req.params.id);
//     if (!blog) return res.status(404).json({ message: 'Blog not found' });
//     res.json(blog);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

app.get('/blogs/:id', async (req, res) => {
  const blogId = req.params.id;

  // Validate ObjectId format first
  if (!mongoose.Types.ObjectId.isValid(blogId)) {
    return res.status(400).json({ message: 'Invalid Blog ID' });
  }

  try {
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Create new blog
app.post('/blogs', async (req, res) => {
  const blog = new Blog({
    title: req.body.title,
    content: req.body.content,
    userId: req.body.userId,
    category: req.body.category
  });
  try {
    const savedBlog = await blog.save();
    res.status(201).json(savedBlog);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update blog
app.put('/blogs/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    // sirf fields update karo jo bheje gaye hain
    if (req.body.title !== undefined) blog.title = req.body.title;
    if (req.body.content !== undefined) blog.content = req.body.content;
    if (req.body.category !== undefined) blog.category = req.body.category;
    if (req.body.likes !== undefined) blog.likes = req.body.likes;

    const updatedBlog = await blog.save();
    res.json(updatedBlog);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete blog
// app.delete('/blogs/:id', async (req, res) => {
//   try {
//     const blog = await Blog.findById(req.params.id);
//     if (!blog) return res.status(404).json({ message: 'Blog not found' });

//     await blog.remove();
//     res.json({ message: 'Blog deleted' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// Delete blog
app.delete('/blogs/:id', async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    res.json({ message: 'Blog deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// // Like a blog
// app.post('/blogs/:id/like', async (req, res) => {
//   try {
//     const blog = await Blog.findById(req.params.id);
//     if (!blog) return res.status(404).json({ message: 'Blog not found' });
//     blog.likes += 1;
//     await blog.save();
//     res.json(blog);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });


// Like / Unlike blog
app.post('/blogs/:id/like', async (req, res) => {
  const { userId } = req.body; // frontend se userId bhejna zaruri hai

  if (!userId) {
    return res.status(400).json({ message: "UserId is required" });
  }

  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    // Check if user already liked
    const index = blog.likes.indexOf(userId);

    if (index === -1) {
      // Agar like nahi kiya hai -> add karo
      blog.likes.push(userId);
    } else {
      // Agar already like kiya hai -> unlike (remove)
      blog.likes.splice(index, 1);
    }

    await blog.save();

    res.json({
      message: index === -1 ? "Blog liked" : "Blog unliked",
      likesCount: blog.likes.length,
      likes: blog.likes
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Home page
app.get('/', (req, res) => res.send('Blog API running with MongoDB!'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at port ${PORT}`));
