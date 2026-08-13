import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Configura cloudinary automáticamente si existe la variable CLOUDINARY_URL en .env
// Ejemplo: CLOUDINARY_URL=cloudinary://<your_api_key>:<your_api_secret>@dkprnfike
cloudinary.config();

export default cloudinary;
