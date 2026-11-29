const mongoose = require('mongoose');
const moment = require('moment');

const Model = mongoose.model('Quote');

const summary = async (req, res) => {
  let defaultType = 'month';

  const { type } = req.query;

  if (type) {
    if (['week', 'month', 'year'].includes(type)) {
      defaultType = type;
    } else {
      return res.status(400).json({
        success: false,
        result: null,
        message: 'Invalid type',
      });
    }
  }

  const statuses = ['draft', 'pending', 'sent', 'accepted', 'declined', 'cancelled'];

  const response = await Model.aggregate([
    {
      $match: {
        removed: false,
      },
    },
    {
      $facet: {
        totalQuote: [
          {
            $group: {
              _id: null,
              total: {
                $sum: '$total',
              },
              count: {
                $sum: 1,
              },
            },
          },
          {
            $project: {
              _id: 0,
              total: '$total',
              count: '$count',
            },
          },
        ],
        statusCounts: [
          {
            $group: {
              _id: '$status',
              count: {
                $sum: 1,
              },
            },
          },
          {
            $project: {
              _id: 0,
              status: '$_id',
              count: '$count',
            },
          },
        ],
      },
    },
  ]);

  let result = [];

  const totalQuotes = response[0].totalQuote ? response[0].totalQuote[0] : null;
  const statusResult = response[0].statusCounts || [];

  if (totalQuotes && totalQuotes.count > 0) {
    const statusResultMap = statusResult.map((item) => ({
      ...item,
      percentage: Math.round((item.count / totalQuotes.count) * 100),
    }));

    statuses.forEach((status) => {
      const found = statusResultMap.find((item) => item.status === status);
      if (found) {
        result.push(found);
      }
    });
  }

  const finalResult = {
    total: totalQuotes?.total || 0,
    type: defaultType,
    performance: result,
  };

  return res.status(200).json({
    success: true,
    result: finalResult,
    message: `Successfully found all quotes for the last ${defaultType}`,
  });
};

module.exports = summary;

