# Explanation

## Design choice:
  I decided to divide the program to three parts, the first one is the post endpoint, the second is the message queue and the last is the websocket dispatcher. The idea is just simple, the post request must not take too long on the process, since Node JS is single threaded, so sync operations can really block other operations. I kept my queue as a simple array with enqueu and dequeue methods. I limited the length to 1000 items, so that it can execute its overflow resolution (lowkey maybe this is the reason why my 2000 posts per seconds fails). My websocket worker is an infinite loop that stops for at least 1 millisecond. The worker dispatches the message to the open sockets in batch (whole 5000, pretty bad design actually) using Promise.all(). The problem is, the loop for accumulating the promises is of the same length as dispatching the message to the sockets in order, so its a useless optimization. 
## How does the queue work
  The queue here is a simple first in and first out algorithm that directs the flow of messages, preserving the order as well as determines what message will be discarded when there is a new message that needs to be enqueued. It also acts as a buffer for the server so that the post request will not wait until the message is sent to the sockets. Instead we can make the post to enqueu message to the queue and the socket worker will be the one to empty the queu.

## How does the broadcasting loop avoid blocking
  The broadcasting loop is not blocked because it is an async function and is not awaited. Therefore it stays on the background, checking the queue for messages and dispatching them to the list of sockets registered to it. And the queue has a great help to it because it simplifies the retrieval of information using in memory data, meaning much faster read operations and there is no need to wait for a post request to finish its process because there is no race condition in read and write operations in between them.
## What limitations remain on the implementation
  One big limitation is the fact that the broadcasting is not optimized. This can be addressed maybe using multithreading. Another one is the limit on the queue. The limit should be greater than the writes per second so that there would be enough buffer for the worker to work with. 

```
--------------------------------
Summary report @ 04:16:20(+0800)
--------------------------------

errors.ECONNREFUSED: ........................................................... 191842
errors.ETIMEDOUT: .............................................................. 3799
http.codes.200: ................................................................ 7069
http.downloaded_bytes: ......................................................... 169656
http.request_rate: ............................................................. 809/sec
http.requests: ................................................................. 145530
http.response_time:
  min: ......................................................................... 0
  max: ......................................................................... 2000
  mean: ........................................................................ 749.2
  median: ...................................................................... 671.9
  p95: ......................................................................... 1587.9
  p99: ......................................................................... 1863.5
http.response_time.2xx:
  min: ......................................................................... 0
  max: ......................................................................... 2000
  mean: ........................................................................ 749.2
  median: ...................................................................... 671.9
  p95: ......................................................................... 1587.9
  p99: ......................................................................... 1863.5
http.responses: ................................................................ 7069
vusers.completed: .............................................................. 7960
vusers.created: ................................................................ 175011
vusers.created_by_name.POST request load: ...................................... 145530
vusers.created_by_name.WebSocket clients: ...................................... 29481
vusers.failed: ................................................................. 167051
vusers.session_length:
  min: ......................................................................... 1.6
  max: ......................................................................... 112322.2
  mean: ........................................................................ 12577.9
  median: ...................................................................... 742.6
  p95: ......................................................................... 105909
  p99: ......................................................................... 110231.4
websocket.messages_sent: ....................................................... 89100
websocket.send_rate: ........................................................... 454/sec
```