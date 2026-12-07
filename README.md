# sky-share

## Testing instructions

REQUIREMENTS:

- [PYTHON 3.13](https://www.python.org/downloads/release/python-3130/)
- [Node.js](https://nodejs.org/)

Do this once:

```
chmod +x setup.sh test.sh
./setup.sh
```

Then, whenever you want to test, run:

```
./test.sh
```

`test.sh` builds the TypeScript once on startup. To rebuild automatically while
you edit `.ts` files, run this in a second terminal:

```
npx tsc --watch
```

To run the unit tests:

```
npm test
```
