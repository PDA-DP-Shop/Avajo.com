const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { v2: cloudinary } = require('cloudinary');

dotenv.config();

// Configure Cloudinary (server-side, with secret)
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const app = express();
app.use(cors());
app.use(express.json());

// Basic health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Avajo API is running smoothly' });
});

// Delete one or more Cloudinary images by publicId
app.post('/api/delete-images', async (req, res) => {
  try {
    const { publicIds } = req.body || {};
    if (!Array.isArray(publicIds) || publicIds.length === 0) {
      return res.status(200).json({ deleted: [], message: 'No images to delete' });
    }

    if (!cloudinary.config().cloud_name) {
      return res.status(500).json({ error: 'Cloudinary is not configured on the server' });
    }

    const result = await cloudinary.api.delete_resources(publicIds);
    return res.status(200).json({ deleted: result.deleted || {}, raw: result });
  } catch (err) {
    console.error('Error deleting Cloudinary images', err);
    return res.status(500).json({ error: 'Failed to delete images from Cloudinary' });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
