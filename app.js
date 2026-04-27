// import packages
const express = require('express'); // express package
const morgan = require('morgan'); // logging middleware

// import routers
const tourRouter = require('./routes/tourRoutes');
const userRouter = require('./routes/userRoutes');

// `express()` adds many methods to `app` variable
const app = express();

// ======================= MIDDLEWARES ======================= //

// log requests and responses to the console
if (process.env.NODE_ENV === 'development') {
  // Works only for dev env
  app.use(morgan('dev'));
}

// parse json data in incoming requests (body)
app.use(express.json());

// expose static files inside specific folder by their urls
app.use(express.static(`${__dirname}/img`));

// =================== MIDDLEWARES (ROUTES) ================== //

// bind routers with specified paths
app.use('/api/v1/tours', tourRouter);
app.use('/api/v1/users', userRouter);

// =========================================================== //

module.exports = app;

/*
## What is MongoDB
- MongoDB is a non-relational database system (NoSQL).
- You can think of a collection as a table of data.
- Inside each collection can contain one or more data structures called documents. You can think of a document as a row in a table.

## KEY MongoDB Features:
- Document Based: it stores data in documnets (field-value pair data structure)
- Scalable: it has built-in scalability making it very easy to distribute data across multiple machines.
- Flexible: No document data schema is required, so each document can have different number and type of fields.
- Performant: it has embedded data models, indexing, sharding, flexible documnets, native duplication, etc. 

## Document Structure
- MongoDB uses BSON data format. It is like JSON, but typed.
- You can think of a fields as a column in SQL.
- Maximum size of each document is 16MB, but it might increase in the future.
- Each document contains a unique ID, which acts as a primary key of that document. It is automatically generated with the ObjectID data type.
- You can put an array as a value which cannot directly do that in SQL, you have to search about workarounds.
- In below example, we do embedded (denormalized) documents by including the comments into the post. so by including related data into a single documnet. This allows for quicker access and easier data models [it's not always the best solution]. In SQL data is always normalized which means we must create a new table for comments and then use the relations.

```json
{
    "_id": ObjectID('587894357498573489'),
    "title": "Rockets, Cars, and MongoDB",
    "author": "Elon Mask",
    "length": 3280,
    "published": true,
    "tags": ["MongoDB", "space", "ev"],
    "comments": [
        {"author": "Jonas", "text": "Interesting stuff!"},
        {"author": "Bill", "text": "How did oyu do it?"},
        {"author": "Jeff", "text": "My rockets are better"}
    ]
}
```

## Basic Commands
- view all databases: `show dbs`
- switch to a db (create if not exist): `use tours`
- view collections of a db: `show collections`
- insert a document to a collection: `db.tours.insertOne()`
- insert multiple documents to a collection: `db.tours.insertMany()`

```bash
db.users.insertOne({name: "Mohamed Mohsen", age: 24});
db.users.insertMany([
    {name: "Mohamed Mohsen", age: 24},
    {name: "Karim Mohsen", age: 30, rating: 5.0}
]);
```

## Querying Documents
- get all documents of a collection: `db.tours.find()`.
- this function can take two objects: `db.tours.find({filter}, {projection})`
    - the returned result filtered based on the filter object.
    - we use the projection object to select some of fields in the output.
- Mongo Operators start with `$` sign.
    - `$lte` : less than or equal
    - `$lt`  : less than
    - `$gte` : greater than or equal
    - `$gt`  : greater than 

```bash
// returns all users their name has the specified value
db.users.find({name: "Mohamed Mohsen"}); 

// returns all users their age less than 20
db.users.find({price: {$lte: 500} });
```

```bash
// after filtering, only name that will be in the output
db.users.find({price: {$lte: 500}}, {name: 1});
```

```bash
// filter with multiple fields [AND]
db.users.find({ price: {$lt: 500}, rating: {$gte: 4.8} });

// filter with multiple fields [OR]
db.users.find({ $or: [price: {$lt: 500}, rating: {$gte: 4.8}] });
```

## Updating Documents
- update first occurrence: `db.tours.updateOne({filter}, {update})`
- update all matched docs: `db.tours.updateMany({filter}, {update})`
- replace the document content with provided data: 
    - `db.tours.replaceOne({filter}, {new_data})`
    - `db.tours.replaceMany({filter}, {new_data})`

```bash
db.tours.updateOne({name: "Snow Adventurer"}, { $set: {price: 567}})
```

## Deleting Documents
- delete first occurrence: `db.tours.deleteOne({filter})`
- delete all matched docs: `db.tours.deleteMany({filter})`

```bash
// delete all documents
db.tours.deleteMany({});
```

## Compass App
- compass is a GUI for MongoDB.
- you can connect to a local mongodb server using ip address and port.
- you can do all things we have done in terminal.

## MongoDB Atlas
- it is a cloud service to host mongodb instances.
- it manages all the pain and scaling databases away from us.
- A cluster is a instance of a database. [keep everything as default]

#### Connect using Compass
1. Inside the cluster click on "Connect".
2. Add your current IP address.
3. Create a username and a password.
4. Done.
5. Choose connection method > compass.
6. Copy the connection string.
7. Open compass, It automatically detects the connection string in clipboard and connects to the database.
8. You need to provide the password.
9. You successfully connected to the database.

Note: On Atlas, you should specify the ip addresses that can connect to our cluster. you can permit all the ip addresses if your data is not sensitive.
- cluster > security > IP whitelist > allow access from anywhere.

#### Connect using Mongo Shell
Same steps as above, until the fifth step.
5. Choose connection method > mongo shell.
6. copy the connection string to the terminal.
*/

/*
## Connect MongoDB with Express
1. Set the connection URL into `config.env` file.
  - Atlas: Choose connection method > app > fetch connection string. [in string, change "test" with collection name]
  - Local: Keep your mongoDB server running.
```env
// Atlas
DATABASE=mongodb+srv://jonas:<password>@cluster0-pwikv.mongodb.net/natours?retryWrites=true

// Local
DATABASE=mongodb://localhost:27017/natours
```

2. Install a MongoDB driver which is basically a software that allows our node code to access and interact with a MongoDB database.
  - There are different MongoDB drivers.
  - The most popular one is **Mongoose**.
  - `mongoose.connect` returns a promise.
```bash
npm i mongoose@5
```

```js
// server.js

const mongoose = require(`mongoose`);

const DB = process.env.DATABASE.replace(
  `<password>`, process.env.DATABASE_PASSWORD
);

mongoose.connect(DB, {
  // some options to deal with some deprecation warnings  
  useNewUrlParser: true,
  useCreateIndex: true,
  useFindAndModify: true
});
```

## Mongoose
- Mongoose is an object data modeling library (ODM).
- It is a layer of abstraction over regular MongoDB driver.
- ODM is just a way for us to write Javascript code that will then interact with a database. so we can use the regular MongoDB driver, but Mongoose gives us a lot more functionality out of the box allowing for faster and simpler development. For example: schemas to model data, easy data validation, simple query API, middleware, etc.
- Mongoose Schema: it is where we model our data, by describing the structure of the data, default values, and validation.
- Mongoose Model: a wrapper for the schema, providing an interface to the database for CRUD operations. Mongoose is all about models.

## Create Schema & Model
- Mongoose Model: A model is like a blueprint that we use to create documents and also to query, update, and delete these documents.
- Mongoose Schema: to create a model, we need a schema. We use the schema to describe our data, to set default values, to validte the data, and so on.

- Mongoose use the native Javascript datatypes.
- ongoose.Schema({schema}, {options})

```js
// Most simple way to describe a schema
const tourSchema = new mongoose.Schema({
  name: String,
  rating: Number,
  price: Number
})
```

```js
// Use schema type options for each field
// Ofcourse options can be different with a different datatype
const tourSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'A tour must have a name'],
    unique: true
  },
  rating: {
    type: Number,
    default: 4.5
  },
  price: {
    type: Number,
    required: [true, 'A tour must have a price']
  }
})
```

```js
// Create a model of our schema
const Tour = mongoose.model('Tour', tourSchema);
```

Recap: we created schema to basically describe our data and also doing some validation, then we created a model of this schema to use it later to create our documents.

```js
const tour1 = new Tour({
  name: 'The Forest Hiker',
  rating: 4.7,
  price: 497
})
```

Note: you don't need to create the collection before in the database, with the first created document, the collection will be created. 

Once you create a document, it has some methods to interact with the database.

```js
// save, return a promise containing saved doc
tour1.save();

// 
```

*/

/*
## MVC Architecture
- Model Layer : is concerned with everything about applications data and the business logic.

- Controller Layer : handle the application's request, interact with models, and send back responses to the client.

- View Layer : It is useful if we are building server-side rendered website. It contains the templates used to generate the view.

## Business Logic [Model] vs. Application Logic [Controller]

Application Logic
- code about the app's implementation, not business code we are trying to solve. For example:
- concerned about managing requests and responses.
- bridge between view and model layers.

Business Logic
- code that directly related to business rules, how the business works, and business needs. Ex:
  - creating new tours in db.
  - checking if user's password is correct.
  - validating user input data.

*/
