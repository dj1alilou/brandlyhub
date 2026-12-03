require('dotenv').config();
const app=require('./app');
const PORT=process.env.PORT||3000;
app.connectDB().then(()=>{
  app.listen(PORT,()=>console.log('http://localhost:'+PORT));
}).catch(e=>{console.error('MongoDB connection failed:',e.message);process.exit(1)});