const queue = require("../../utils/dataStructures/queue");
const inMemoryQueue = require("../../utils/dataStructures/queue");

module.exports = async (req, res) => {
  try {
    if(! req.body || !req.body.message){
      throw new Error("Message cannot be empty");
    }
    const message = req.body.message;
    queue.enqueue(message);
    console.log(inMemoryQueue.size());
    res.status(200).json({ message: "successful" });
  } catch (err) {
    console.error(`Error encountered at the publish controller: ${err}`);
    res.status(400).json({ message: `Something went wrong: ${err.message || err}` });
  }
};