import random
import time
import asyncio
from dataclasses import dataclass
from enum import Enum
from queue import Queue
from collections import defaultdict
from typing import Annotated
from pydantic import BaseModel, Field
from fastapi import FastAPI, HTTPException, Depends, Query, status
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from Client import random_id

MAX_ID = 10000
DEAD_TIME_S = 5 # Seconds

app = FastAPI(title="Sky-Share Backend API", version="0.0.1")

def prune_dead_clients():
    # TODO
    return

class ResponseStatus(str, Enum):
    ALIVE = "ALIVE"
    DEAD = "DEAD"
    SEND = "SEND"
    RECEIVE = "RECEIVE"
    REJECTED = "REJECTED"

class PingResponse(BaseModel):
    status: ResponseStatus = Field(examples=[
        ResponseStatus.ALIVE,
        ResponseStatus.DEAD,
        ResponseStatus.SEND,
        ResponseStatus.RECEIVE,
        ResponseStatus.REJECTED,
    ])

class OperationType(str, Enum):
    TRY_SEND = "TRY-SEND"
    REJECT = "REJECT"
    ACCEPT = "ACCEPT"

@app.get("/register")
async def register_endpoint():
    """
    Obtain a device "registration" in the form of an unique ID 
    """
    # TODO
    return "placeholder-id"

@app.get("/all-clients") 
async def all_clients_endpoint():
    """
    DEBUG endpoint for checking client tracking functionality.
    Do not use this for the production frontend!
    """
    # TODO
    return "No clients for now. Server is still a WIP. Come back later!"

@app.get("/clients-at")
async def clients_at_endpoint():
    """
    Get a list of clients close to the location associated with your ID
    """
    # TODO
    return "No clients! WIP!!!"

@app.get("/client-exists")
async def client_exists_endpoint() -> bool:
    """
    Check if a client with a certain ID exists
    """
    # TODO
    return False

@app.get("/ping")
async def ping_endpoint():
    """
    Tell the server you're alive and get updates on what to do.

    On the response, if you get **ALIVE**, your ID is still valid and
    you can keep executing operations.

    In the case of a **DEAD** status, it is the client's responsibility
    to get a new ID by fetching the `/register` endpoint.

    **SEND**, **RECEIVE** and **REJECTED** responses are meant to initiate
    file sending, initiate file receival, and terminate it by rejection,
    respectively. In the case of these, the response body will also include
    more information on the sending, receival or rejection.
    """
    # TODO
    return "Didn't ping yet. This is a WIP"

@app.get("/try-send")
async def try_send_endpoint():
    """
    Attempt to start a file send from `sender` to `receiver`. 

    This GET request won't return success/failure information.
    This information will be available as the "status" inside
    the /ping response. The client that "tried send"ing will
    get a ping response of SEND once the receiver accepted
    their file or REJECTED once they rejected it.
    """
    # TODO


static_dir = Path(__file__).resolve().parent.parent / "static"
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

if __name__ == "__main__":
    print("Here are some random IDs for you:")
    for i in range(10):
        id = random_id()
        print(f"\t{id}")