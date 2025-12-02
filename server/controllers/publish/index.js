module.exports = async (req, res) => {
  try {
    console.log("controller");
    res.status(200).json({ message: "successful" });
  } catch (err) {
    console.error(`Error encountered at the publish controller: ${err}`);
    res.status(400).json({ error: err.message || err });
  }
};