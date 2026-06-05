import express, { response } from "express";
import bodyParser from "body-parser";
import pg from "pg";
import bcrypt from "bcrypt";
import passport from "passport";
import { Strategy } from "passport-local";
import session from "express-session";
import env from "dotenv";
const app = express();
const port = 3000;
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

env.config();
app.listen(port, (req,res)=>{
 console.log("app is listening....")
});

const db = new pg.Client({
  user: "postgres",   
  host: "localhost",  
  database: "studyflow",  
  password: "arpita2005", 
  port: 5432          
});
db.connect();

app.use(session({
  secret: process.env.SECRET_USER, // Used to sign the session ID cookie
  resave: false,             // Prevents saving session if nothing changed
  saveUninitialized: true,  // Forces a new, empty session to be saved
}));

app.use(passport.initialize());
app.use(passport.session());

app.get("/register",(req,res)=>{
 res.render("register.ejs", null)
 console.log( "loading");
});

const saltround = 10; 

app.post("/register", async(req,res)=>{
    try {
        const email = req.body.email;
const pass = req.body.password;
console.log(email);
console.log(pass);
bcrypt.hash(pass , saltround , async(err,hash)=>{
        await db.query("INSERT INTO users (email,password) VALUES ($1,$2)" , 
[ email , hash])
      });
console.log("done");
res.send("completed");
    } catch (error) {
        console.log(error);
    }
});

app.get("/subjects/:id", async(req,res)=>{
       let id = req.params.id;
      console.log(id);
       let result = await db.query("SELECT * FROM subjects WHERE id = $1" , [id]);
       let result2 = await db.query("SELECT * FROM tasks WHERE subject_id = $1" , [id]);
       let ress = result.rows[0];
       let ress2 = result2.rows;
       console.log(ress);
       console.log(ress2)
        res.render("subjects.ejs", {name: ress.name , tasks: ress2  , subid: id} )
});

app.get("/login" , (req, res)=>{    
   res.render("login.ejs", null);   
});

app.post("/login",
    passport.authenticate("local", {
  successRedirect: '/dashboard',
  failureRedirect: '/login'
})
);

app.get("/logout", (req, res) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect("/login");
  });
});

passport.use("local" , 
    new Strategy( async function verify(username, password, cb) {
    try {
        const result = await db.query("SELECT * FROM users WHERE email = $1",[username]);
        console.log(result)
        if (result.rows.length>0){
            let user = result.rows[0];
            let enterpass = user.password;
             bcrypt.compare(password, enterpass , (error, validate)=>{
             if (validate) {
                console.log('userrr authenticated');
                return cb(null,user);
            } else {
                console.log(error)
                return cb(null , false);
            } 
             }); 
    } else{
           return cb(null, false);
    }
  } catch (error) {
        console.log(error);
    }}
));

    passport.serializeUser(function(user, cb) {
  console.log("SERIALIZE RUNNING:", user);
  cb(null, user.id); 
});
  
app.get("/dashboard", async (req, res) => {
  try {
    let user_id = req.user.id;

    let result = await db.query(
      "SELECT * FROM subjects WHERE user_id = $1",
      [user_id]
    );
    let number = result.rows.length;

    res.render("dashboard.ejs", {
      subject: result.rows,
      total: number
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Server error");
  }
});

passport.deserializeUser(async (id, cb) => {
  const result = await db.query(
    "SELECT * FROM users WHERE id = $1",
    [id]
  );
  cb(null, result.rows[0]);  
});


app.post("/add-subject", async (req, res) => {
  try {
    let user_id = req.user.id;
    let subject = req.body.subject;

    await db.query(
      "INSERT INTO subjects (name, user_id) VALUES ($1, $2)",
      [subject, user_id]
    );

    res.redirect("/dashboard");
  } catch (error) {
    console.log(error);
    res.status(500).send("Server error");
  }
});

app.post("/subjects/:id/tasks", async (req, res) => {
  try {
    let sub_id = req.params.id;
    let task = req.body.task;
   await db.query("INSERT INTO tasks (title , subject_id) VALUES ($1 , $2)",[task , sub_id]);
        console.log(req.body.task)
    res.redirect(`/subjects/${sub_id}`);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

app.post("/tasks/:id/update", async (req, res) => {
  try {
    const taskId = req.params.id;
    console.log(taskId);
    const title = req.body.title;
    const subjectId = req.body.subjectId;
   console.log(req.body);
    await db.query(
      "UPDATE tasks SET title = $1 WHERE id = $2",
      [title, taskId]
    );

    res.redirect(`/subjects/${subjectId}`);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

app.post("/tasks/:id/complete" , async(req,res)=>{
try {
    const taskId = req.params.id;
    const subjectId = req.body.subjectId;
    const t = true;
    await db.query(
      "UPDATE tasks SET completed = $1 WHERE id = $2",
      [t,taskId]
    );
    res.redirect(`/subjects/${subjectId}`);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
})

app.post("/tasks/:id/delete", async (req, res) => {
  try {
    const taskId = req.params.id;
    const subjectId = req.body.subjectId;

    await db.query(
      "DELETE FROM tasks WHERE id = $1",
      [taskId]
    );

    res.redirect(`/subjects/${subjectId}`);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

app.get("/tasks", async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await db.query(
      `SELECT 
         subjects.id AS subject_id,
         subjects.name AS subject_name,
         tasks.id AS task_id,
         tasks.title AS task_title
       FROM subjects
       LEFT JOIN tasks
       ON subjects.id = tasks.subject_id
       WHERE subjects.user_id = $1
       ORDER BY subjects.id, tasks.id`,
      [userId]
    );

    res.render("tasks.ejs", {
      rows: result.rows
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

app.get("/subjects", async(req,res)=>{
    const userId = req.user.id;
  const result = await db.query("SELECT * FROM subjects WHERE user_id = $1 ",[userId]);
res.render("list.ejs" 
      , {subject: result.rows})
   
});
