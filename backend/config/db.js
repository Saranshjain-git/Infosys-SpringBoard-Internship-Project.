// const mongoose = require('mongoose');
// const { MongoMemoryServer } = require('mongodb-memory-server');

// let mongod = null;

// const connectDB = async () => {
//   const dbUri = process.env.MONGODB_URI || 'mongodb+srv://Saransh:Sar782ansh@cluster0.negtkdi.mongodb.net/Policy-GPT?appName=Cluster0';
//   try {
//     // Attempt connection with a short timeout to prevent long hangs
//     const conn = await mongoose.connect(dbUri, {
//       serverSelectionTimeoutMS: 2000
//     });
//     console.log(`MongoDB Connected: ${conn.connection.host}`);
//   } catch (error) {
//     console.warn(`Standard MongoDB connection refused at ${dbUri}. Starting In-Memory MongoDB...`);
//     try {
//       mongod = await MongoMemoryServer.create();
//       const uri = mongod.getUri();
//       const conn = await mongoose.connect(uri);
//       console.log(`In-Memory MongoDB Server Started and Connected: ${uri}`);
//     } catch (memError) {
//       console.error(`Failed to initialize In-Memory MongoDB: ${memError.message}`);
//       process.exit(1);
//     }
//   }
// };

// module.exports = connectDB;


const mongoose = require('mongoose');
const dns = require('dns');

// Set public DNS servers to resolve MongoDB Atlas SRV records correctly on local machines with DNS lookup issues
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = async () => {
  const dbUri = process.env.MONGODB_URI || 'mongodb+srv://Saransh:Sar782ansh@cluster0.negtkdi.mongodb.net/Policy-GPT?appName=Cluster0';
  try {
    const conn = await mongoose.connect(dbUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;