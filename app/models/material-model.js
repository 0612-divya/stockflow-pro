const mongoose=require("mongoose");

const materialSchema=new mongoose.Schema({
    name:String,
    materialCode:String,
    unit:String,
    quantity:{
        type:Number,
        default:0
    },
    minStock:{
        type:Number,
        default:0
    },
    company:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Company",
    },
    site:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Site",
    },
    image: {
        url: {
            type: String,
            default: ""
        },
        public_id: {
            type: String,
            default: ""
        }
    }

},{timestamps:true});

const Material=mongoose.model("Material",materialSchema);
module.exports=Material;