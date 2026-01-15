const mongoose =require('mongoose')
mongoose.connect('mongodb://127.0.0.1:27017/testapi')

const userschema = mongoose.Schema({
    username:String,
    name:String,
    password:String,
    email: String,
    age:Number,
    post:[{
        type: mongoose.Schema.Types.ObjectId, ref :'post'
    }],
    profilepic :{
        type: String,
        default:"pp.jpg"
    }
     
    
})
module.exports =mongoose.model('mongo',userschema)