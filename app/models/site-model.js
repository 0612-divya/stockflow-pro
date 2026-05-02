const mongoose=require("mongoose");

const siteSchema=new mongoose.Schema({
   name:String,
   siteCode:String,
   address:String,
   contactPerson:String,
   company:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Company"
   },
   user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
   },


},{timestamps:true});

const Site=mongoose.model("Site",siteSchema)
module.exports=Site;