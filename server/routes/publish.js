module.exports = (router) => {
  router.post("/publish", (req, res) => {
    console.log("publish endpoint");
    res.send("From publish endpoint");
  })
}