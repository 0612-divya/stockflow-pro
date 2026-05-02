const mongoose =require("mongoose")

const companySchema=new mongoose.Schema({
    companyName:String,
    address:String,
    registrationNumber:String,
    description:String,
    contactNumber:String,
    approved:
    { 
        type:Boolean, 
        default:false 
    },
    subscribed: {
      type: Boolean,
      default: false,
    },
    createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", 
  },
  
},{timestamps:true})

const Company=mongoose.model("Company",companySchema)
module.exports=Company;