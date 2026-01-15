const mongoose =require('mongoose')

const postschema = mongoose.Schema({
    
    user:{
        type: mongoose.Schema.Types.ObjectId, ref :'mongo'
    },
    date:{
               type: Date,
               default: Date.now
    },
    content: String,
    likes:[{
        type: mongoose.Schema.ObjectId, ref :'mongo'
    }]
    
    
})
module.exports =mongoose.model('post',postschema)