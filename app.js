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

---------------------------------------
---------------------------------------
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

## Document Methods
Once you create a document, it is assigned some methods to interact with the database.

#### Creating Documents

```js
// create a new document, then save, return promise
const newTour = new Tour({});
newTour.save();

// create and save directly, return promise
Tour.create({});
```

Note: if the validation fails, the promise is rejected.

Note: if you send to a document fields that are not in the schema, the document will be saved, but these fields will be ignored.

#### Reading Documents

```js
// return all the documents wrapped in a promise
Tour.find();

// return the specified document wrapped in a promise
Tour.findById(<id>);
```

Note: `Tour.findById(<id>)` is just a shorthand for `Tour.findOne({ _id: <id> })`.

#### Updating Documents

```js
Tour.findByIdAndUpdate(<id>, {data}, {options});
```

Note: to make `findByIdAndUpdate` function returns the new object, apply options `{new: true}`. Also to make the validations you have specified work, put `{runValidators: true}` in options.

#### Deleting Documents

```js
Tour.findByIdAndDelete(<id>);
```

*/

/* ## Schema Creation
  - type: use the built-in Javascript data types.
  - required: [bool] can specify err msg.
  - unique: [bool] can specify err msg.
  - trim: [bool] only works for strings.
  - default:
  - maxLength: [max, err msg]
  - minLength: [min, err msg]
  - min: [min, err msg]
  - max: [max, err msg]

  N: When you give `default: Date.now()` to mongo, it will be converted into the current date.
  N: when you pass a string into a date, mongo try parse it as a date, if failed, it throws an error.
  N: we can exclude a field from the response by using `select: false`.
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

/* ## Filtering
  - `req.query` : to access the sent query params.
  
  Mongoose has two ways to write db queries.
  1. use a filter object.
  ```js
  const tours = Tour.find({
    duration: 5,
    difficulty: 'easy'
  });
  ```
  2. use special mongoose methods.
  ```js
  const tours = Tour
    .find()
    .where('duration')
    .equals(5)
    .where('difficulty')
    .equals('easy');
  ```

  we don't use query parameters only for filtering, we also use it for pagination and sorting. so if we pass `page=5` with the above setup that will result in an empty tours as our behavior treats `page` as a tour property.

  The solution is specify an execulding or including array of fields, then loop over the object to keep or remove fields.

  ```js
  // 1. take a hard copy of req.query
  const queryObj = {...req.query}; // hard copy

  // 2. create an exculding list of fields
  const excludedFields = ['page', 'sort', 'limit', 'fields'];

  // 3. remove fields of execulding list from obj
  excludedFields.forEach(el => delete queryObj[el]);

  // 4. filter
  const tours = Tour.find(queryObj);
  ```
  ```js
  // 1. specify an including list of fields.
  // 2. loop the `req.query` obj using list of fields.
  // to keep only the wanted fields.
  ```

  Important Note: as soon as we use `await` here `await Tour.find(queryObj)`, the query will be executed and come back with the documents so there is no way to do sorting or paginaton. so the solution for that:
  
  ```js
  // build query
  const query = Tour.find(queryObj);
  ...
  
  // execute query
  const tours = await query;
  ```

  ## Advanced Filtering
  sometimes we want the client to can filter the results with operators like >, <, >=, <=, etc.
    - simply we do: `/api/v1/tours?duration[gte]=5`
    - this results: `{ difficulty: 'easy', duration: {gte: '5'} }`
    - There is a missing `$` to the operator. The solution is to basically add a `$` to all the operators.
      - `eq` equal
      - `gt` greater than
      - `gte` greater than or equal
      - `lt` less than
      - `lte` less than or equal

    ```js
    const queryStr = JSON.stringify(queryObj);
    // the first argument of callback is the matched word
    queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
    const query = Tour.find(JSON.parse(queryStr));
    ```
    
    - `/api/v1/tours?duration[gte]=5&duration[lte]=7`
*/

/* ## Sorting
- to sort we use `sort()` method on the query object.
- this method takes fields used in sorting like this: sort('price rating').
- the above example means we order based on the price, then rating.
- We can't add spaces in the url so we use comma then replace it with space.
- we can change the order destination by simplay adding '-':
  - ascending order: `/api/v1/tours?sort=price`
  - descending order: `/api/v1/tours?sort=-price`
```js
// ...some code above
if (req.query.sort) {
  const sortBy = req.query.sort.split(',').join(' ');
  query = query.sort(sortBy);
} else { // when client doesn't provide sort settings (default)
  query = query.sort('-createdAt');
}
```
*/

/* ## Field Limiting
It means allowing clients to choose which fields they want to get back in the response. something like: `/tours?fields=name,duration,difficulty`.

Include Fields : We can do that using `query.select()` method. This method expects a string containing fields separated by spaces: 'name duration difficulty'.

Exclude Fields : if you have 10 fields and you want to exculde like 2, of course don't specify the 8, you can do that using `query.select('-name -duration')`

```js
if (req.query.fields) {
  const fields = req.query.fields.split(',').join(' ');
  query = query.select(fields);
} else {
  query = query.select('-__v');  
}
```
*/

/*
## Pagination
We want make the client be able to do that: `api/v1/tours?page=2&limit=10` which means reterive page number 2 with 10 items per the page.
- `query.skip(<num>)` : the amount of items should be skipped. 
- `query.limit(<num>)` : the amount of items per page.

```js
const page = Number(req.query.page) || 1;
const limit = req.query.limit || 10;
const skip = (page - 1) * limit;

query = query.skip(skip).limit(limit);

// Error handling
if (req.query.page) {
  const numTours = await Tour.countDocuments();
  // this line supposed we are inside try..catch block
  if (skip >= numTours) throw new Error('This page doesn't exist');
}
```
*/

/*
## Aliasing
It means providing alias route that might be requested all the time. For example, this route is requested too much `api/v1/tours?limit=5&sort=-ratingsAverage,price` so we can create a simple route makes the user skip writing these all query parameters.

```js
// tourRoutes.js

// we are still using `getAllTours`, but we have added a middleware that adds the required query params to the req.
router
  .route('/top-5-cheap')
  .get(tourController.aliasTopTours, tourController.getAllTours);
```

```js
// tourController.js

exports.aliasTopTours = (req, res, next) => {
  req.query.limit = '5',
  req.query.sort = '-ratingsAverage,price';
  req.query.fields = 'name,price,ratingsAverage,summary,difficulty';
  next();
};
```
*/

/*
## API Features Best Practices
It is better to separate the AI features into a separated class and move this class into a separated file.

The instructor passes the query beside queryString to not make the class bound to only one resource.
*/

/*
## Aggregation Pipeline (Matching & Grouping)
- It means defining a pipeline where all documents of a collection go through it to aggregate the results. For example, we can use an aggregate pipeline to calculate averages.
- It is a MongoDB feature, but mongoose gives us access to it.
- Aggregation sis a bit like a regular query. The difference is that we can manipulate the data in a different stages. We pass an array contains these stages. To see all the available stages: https://www.mongodb.com/docs/manual/reference/mql/aggregation-stages/

```js
// tourController.js

exports.getTourStats = async (req, res) => {
  try {
    const stats = await Tour.aggregate([
      {
        $match: { ratingsAverage: {$gte: 4.5} }
      },
      {
        $group: {
          _id: null, // try use 'difficulty' fields
          num: { $sum: 1 }, // for each doc, 1 is added to 'num'
          numRatings: { $sum: '$ratingsQuantity' },
          avgRating: { $avg: '$ratingsAverage' },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      },
      {
        $sort: { avgPrice: 1 } // 1 for ascending
      },
      {
        $match: { _id: { $ne: 'EASY' } } // we can repeat stages
      }
    ])
  } catch (err) {

  }
}
```

Notes
- `_id: null` : we here pass the fields that we group based on it, passing null means we want one group.

#### unwind
- it is used to deconstruct an array field from input document and then output ond document for each array element.

```js
const plan = await Tour.aggregate([
  {
    $unwind: '$startDates'
  },
  {
    $match: {
      startDates: {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      }
    }
  },
  {
    $group: {
      _id: { $month: '$startDates' }, // extract month
      numTourStarts: { $sum: 1 },
      tours: { $push: '$name' } // create an array
    }
  },
  {
    $addFields: { month: '$_id' } // add a field to each doc
  },
  {
    $project: { _id: 0 } // remove the `_id`
  },
  {
    $sort: { numTourStarts: -1 } // descending
  },
  {
    $limit: 6 // limit documents number
  }
]);
```

*/

/*
## Virtual Properties
They are basically fields that we can define on our schema but will not be saved in the database.

We typically use them if the value of the field depends on other fields. For example we wanna create a field that contains the tour duration in weeks, this field we can easily convert from the `duration` field.

The virtual property will be created each time we get some data from the database.

We use a regular function and not an arrow function because we need to use `this` keyword.

By default virtual properties are not sending back to the client. To send them, we need to use option in our schema.

Note: we cannot use a virtual property in a query as they don't exist in the database.

```js
// tourModel.js

const tourSchema = new mongoose.Schema(
  {schema-definition}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

tourSchema.virtual('durationWeeks').get(function() {
  return this.duration / 7;
});
```

*/

/*
## Mongoose Middlewares
Mongoose also has the concept of middleware. We typically use mongoose middleware to make something happen between two events.

For example, each time a new document is saved to the db, we can run a function between the save command is issued and the actual saving.

Middlewares in Mongoose can be applied before or after an event.


There are four types of middleware in Mongoose:
1. Document
2. Query
3. Aggregate
4. Model

Note you can visit the documentation and explore the other methods that can make each middleware works. For example, we have discussed `save` for document middleware, but there are `remove`, `validate.

#### Document Middleware
- middleware that can act on the currently processed doc.
- tourSchema.pre(<event>, <callback>)  : before
- tourSchema.post(<event>, <callback>) : after
- `this` : it points to the currently processed document.

```js
// Example
// Middleware runs before `save` and `create`
tourSchema.pre('save', function(next) {
  this.slug = slugify(this.name, { lower: true });
  next();
})

// `doc` is the document that has just been saved
tourSchema.post('save', function(doc, next) {
  console.log(doc);
  next();
})
```

Note: here we have added slug to the document before saving it, but it will not be saved if you haven't defined it in the schema. As only what you defined in the schema will be saved.

#### Query Middleware
- It allows us to run functions before or after a query is executed.
- `tourSchema.pre('find', function(next) {})`
- `this` : it points to the current query object.

```js
tourSchema.pre('find', function(next) {
  this.find({ secretTour: { $ne: true } });
})
```

Note: this middleware runs only for `find` method, not for `findOne` and its siblings. You can add another middleware for `findOne` like below, or just provide only one middleware and make it runs for all the methods using the regular expressions.

```js
tourSchema.pre('findOne', function(next) {
  this.find({ secretTour: { $ne: true } });
})
```

```js
// this regular expression means all strings start with `find`
tourSchema.pre('/^find/', function(next) {
  this.find({ secretTour: { $ne: true } });
  this.start = Date.now();
  next();
})
```


```js
tourSchema.post('/^find/', function(next) {
  console.log(`Query took: ${Date.now() - this.start} ms`);
})
```

#### Aggregation Middleware
- it allows us to add hooks before or after n aggregation happens.
- `tourSchema.pre('aggregate', function(next) {})`
- `this` : it points to the current aggregation object.

```js
// we need to execulde secret tours from any aggregation
// so we will add a match stage to the aggregation pipeline
tourSchema.pre('aggregate', function(next) {
  // `unshift` adds an element at the beginning of an array
  this.pipeline().unshift({ $match: { secretTour: { $ne: true } } });
  next();
})
```
*/

/*
## Data Validation
Mongoose has a built-in validation system that allows us to validate data before saving it to the database.

`required` is a validator, but `unique` doesn't.

Some of validators available for all data types and some are available only for specific data types.

You have noticed that we write many of validators like these: `required: [true, 'error msg']` and for enums, we do that: `{
  values: ['1', '2', '3'],
  message: 'error msg'
}`. The way of writing enums is the main and the way of writing `required` is like a shorthand.

#### Custom Validators
validator is a function that returns `true` or `false`. If it returns `false`, this means there is an error.

We use a normal function because `this` points to the current docuement. If you didn't need to use it, so use arrow functions.

If you don't need to use a custom error message so you can just: `validate: function(val) { return val < this.price; }`.

This keyword `({VALUE})` is a special variable that will be replaced with the value of the field that is being validated. This thing is related to mongoose.

```js
// here we put a role that the discount must be less than the price
priceDiscount: {
  type: Number,
  validate: {
    validator: function(val) {
      return val < this.price;
    },
    message: 'Discount price ({VALUE}) should be below regular price'
  }
}
```

Note: `this` points to the current document only in creating new documents, but in updating documents, `this` points null.

#### Validator Libraries
They comes with ready-to-use validators instead of writing them manually. The most populr ones:
- [validator.js](https://github.com/validatorjs/validator.js)
- [express-validator](https://github.com/validatorjs/validator.js)

```js
name: {
  validate: [validator.isAlpha, 'error msg']
}
```

*/

/*
01. connect to a database.
02. create a model, and a document.
03. apply MVC architecture.
04. implement CRUD documents.
05. Do Filtering, Sorting, Pagination.
07. Do Limiting Fields.
08. Do Aliasing.
09. Refactor API features (filtering, etc.) into a class.
10. Aggregation Pipeline.
11. Use virtual properties.
12. Use Mongoose Middlewares.
13. do data validation.
*/

