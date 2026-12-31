# Promise vs Observable

| | Promise | Observable |
|---|---|---|
| Values | One value or error | Zero, one or many over time |
| Starts | As soon as it is created | Usually when subscribed |
| Cancel | No built-in way | `unsubscribe()` |
| Tools | `then`, `catch`, `finally`, `await` | `map`, `filter`, `tap`, `catchError` and more |

The `async` pipe subscribes in the template and unsubscribes when the component is destroyed.

## Run
    npm install
    npm start
