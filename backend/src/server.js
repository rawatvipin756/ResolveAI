const express=require("express");
const cors=require("cors");

const app=(express());
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;

app.get("/",(req,res)=> {
  res.json({
    message: "Welcome to ResolveAI API"
  });
});

app.listen(PORT,()=> {
  console.log(`Server is connected to PORT ${PORT}`);
});