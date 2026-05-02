const mongoose=require("mongoose");
const userSchema=new mongoose.Schema({
    name:String,
    email:String,
    password:String,
    role:{
        type:String,
        enum:["admin","company","user"],
    },
    company: 
    {
         type: mongoose.Schema.Types.ObjectId, 
         ref: 'Company' 
    }, 
    site: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Site", 
  },
    
},{timestamps:true});

const User=mongoose.model("User",userSchema)
module.exports=User;