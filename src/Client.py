import random

WORD_BANK = ["apple", "banana", "tree", "dragon", "fire", "underground", "rainbow", "wheel", "drum", "giant", "hipster"]

def random_id() -> str:
    first_word_idx = random.randint(0, len(WORD_BANK) - 1)
    second_word_idx = (random.randint(0, len(WORD_BANK) - 2) + first_word_idx) % len(WORD_BANK)

    return f"{WORD_BANK[first_word_idx]}-{WORD_BANK[second_word_idx]}"

class Client:
    id: str

class ClientStore:
    clients: dict[str, Client]