class APIFeatures {
  constructor(query, queryString, options) {
    this.query = query; // query object
    this.queryString = queryString; // query params coming in request
    this.allowedFilterFields = options.allowedFields || [];
  }

  filter() {
    let queryObj = {};

    // create an object with passed fields in req
    this.allowedFilterFields.forEach(key => {
      if (Object.hasOwn(this.queryString, key)) {
        queryObj[key] = this.queryString[key];
      }
    });

    // adds `$` sign to operators be valid operator for mongodb
    queryObj = JSON.parse(
      JSON.stringify(queryObj).replace(
        /\b(gte|gt|lte|lt)\b/g,
        match => `$${match}`
      )
    );

    // add new query to existing query
    this.query = this.query.find(queryObj);

    return this;
  }

  sort() {
    if (this.queryString.sort) {
      // `sort` method takes fields like this 'age price'
      //  so we do string manipulation
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      // do default sorting
      this.query = this.query.sort('-createdAt');
    }

    return this;
  }

  limitFields() {
    if (this.query.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      // `-` means select all except provided field
      this.query = this.query('-__v');
    }

    return this;
  }

  paginate() {
    const page = Number(this.queryString.page) || 1;
    const limit = Number(this.queryString.limit) || 10;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}

module.exports = APIFeatures;
