const mongoose = require("mongoose");

const unsupportedTransaction = (error) =>
  error.code === 20 ||
  error.code === 263 ||
  error.code === 303 ||
  /transaction numbers are only allowed|does not support transactions/i.test(error.message || "");

exports.withMongoTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    if (unsupportedTransaction(error)) {
      const transactionError = new Error("This operation requires MongoDB transactions; configure a replica set or MongoDB Atlas");
      transactionError.status = 503;
      transactionError.cause = error;
      throw transactionError;
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
