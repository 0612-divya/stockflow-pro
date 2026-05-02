const mongoose=require("mongoose");

const materialLogSchema=new mongoose.Schema({
    material:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Material"
    },
    materialName: {
    type: String,
    required: true
    },
    materialCode: {
    type: String,
    required: true
    },
    site:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Site"
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    action:{
        type:String,
        enum:["add", "use", "restock","update","delete"],
    },
    company: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Company",
  required: true
},
    quantity:Number,
    previousStock:Number,
    newStock:Number,
    reason:String,
    date:{
        type:Date,
        default:Date.now
    },


},{timestamps:true});

const MaterialLog=mongoose.model("MaterialLog",materialLogSchema);
module.exports=MaterialLog;