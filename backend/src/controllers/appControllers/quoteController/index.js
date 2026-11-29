const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Quote');

const create = require('./create');
const update = require('./update');
const remove = require('./remove');
const paginatedList = require('./paginatedList');
const convert = require('./convert');
const summary = require('./summary');

methods.create = create;
methods.update = update;
methods.delete = remove;
methods.list = paginatedList;
methods.convert = convert;
methods.summary = summary;

module.exports = methods;

