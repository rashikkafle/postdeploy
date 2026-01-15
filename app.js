const express = require('express')
const app= express()
const usermodel =require('./model/mongo')
const postmodel =require('./model/post')
const cookieparser = require('cookie-parser')
const bcrypt =require('bcryptjs')
const jwt =require('jsonwebtoken')
const upload =require('./multer')

app.set('view engine','ejs')

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(cookieparser())
app.use(express.static('public'))

app.get('/test', isloggedin, (req,res)=>{
    
    res.render('test')
})
app.post('/upload', isloggedin,upload.single('image'),async(req,res)=>{
 const user=  await   usermodel.findOne({
        email : req.user.email
    })
    user.profilepic =req.file.filename
    await user.save()
    console.log(req.file)
    res.redirect('/profile')
})

app.get('/', async (req, res) => {
    const users = await usermodel.find()
    res.render('index', { users })
})
app.get('/profile', isloggedin,async (req, res) => {

    const user= await usermodel.findOne({email :req.user.email}).populate('post')
    const posts = await postmodel.find().populate('user')

    res.render('profile',{user,posts})
})
app.post('/post', isloggedin,async (req, res) => {
   const {content}= req.body
    const user= await usermodel.findOne({email :req.user.email})
    const posts =await postmodel.create({
        user: user._id,
        content
    })

    user.post.push(posts._id)
    await user.save()

    res.redirect('/profile')
})

app.post('/create', async (req, res)=>{
    const {username, password,name,email,age}= req.body
    const userss = await usermodel.findOne({email})
    if(email === userss.email) return res.send('email already exist')

const salt = await bcrypt.genSalt(10)
const hash = await bcrypt.hash(password,salt)
    let users= await usermodel.create({
        username,
        password: hash,
        age,
        name,
        email
    }) 
 let token = jwt.sign({email, userid:users._id},'hello')
 res.cookie('token',token)
 

 
    res.redirect('/login')

    
})

app.get('/login',(req,res)=>{
    res.render('login')
  })

app.post('/login', async(req, res)=>{
    const {email, password}= req.body

    
const users = await usermodel.findOne({email})
console.log(users.username)

if(!users) return res.send('something went wrong')
  let match = await bcrypt.compare(password, users.password)
if(!match) return res.send('error occured')
    const token =  jwt.sign({ email, userid: users._id }, 'hello');
    res.cookie('token', token);
    console.log("done")
    res.redirect('/profile')


    })
  



app.get('/logout',(req,res)=>{
    res.cookie('token','')
    res.redirect('/')
})

function isloggedin(req,res,next){
    if(!req.cookies.token){
        res.send('login first')
    }
 const data=   jwt.verify(req.cookies.token,'hello')
 req.user =data
 next()
}
app.get('/deleteall', async(req,res)=>{
  await usermodel.deleteMany({})
  res.redirect('/')
})

app.get('/delete/:id', async(req,res)=>{
   const post= await postmodel.findOneAndDelete({
        _id:req.params.id
    })

    await usermodel.findOneAndUpdate( post.user,{ 
   $pull :{post: post._id}
    })
    res.redirect('/profile')
})

app.get('/update/:id',async(req,res)=>{
    const update = await postmodel.findOneAndUpdate({
        _id:req.params.id
    },
    {
        content
    },{new:true}
)
res.redirect('/profile')
})

app.get('/like/:id', isloggedin,async(req,res)=>{
   const post= await postmodel.findOne({ _id :req.params.id}).populate("user")
     
    if(!post){
        res.send("post not found")
    }
   if(post.likes.indexOf(req.user.userid)== -1){
              post.likes.push(req.user.userid)

   }else{
    post.likes.splice(post.likes.indexOf(req.user.userid),1)
   }

    await post.save()
        res.redirect('/profile')

})

app.listen(3000)