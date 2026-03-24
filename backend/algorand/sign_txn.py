"""
Transaction signing helper functions
"""

import os
import base64
from algosdk import account, mnemonic, transaction
from cryptography.fernet import Fernet

# Get encryption key from environment
ENCRYPTION_KEY = os.getenv("ENCRYPTION_KEY", "DummyKeyForLocalDev").encode()
cipher = Fernet(ENCRYPTION_KEY)


def encrypt_mnemonic(mnemonic_phrase: str) -> str:
    """Encrypt mnemonic phrase for secure storage"""
    encrypted = cipher.encrypt(mnemonic_phrase.encode())
    return base64.b64encode(encrypted).decode()


def decrypt_mnemonic(encrypted_mnemonic: str) -> str:
    """Decrypt mnemonic phrase"""
    encrypted = base64.b64decode(encrypted_mnemonic)
    decrypted = cipher.decrypt(encrypted)
    return decrypted.decode()


def get_address_from_mnemonic(mnemonic_phrase: str) -> str:
    """Get Algorand address from mnemonic"""
    private_key = mnemonic.to_private_key(mnemonic_phrase)
    address = account.address_from_private_key(private_key)
    return address


def sign_transaction(txn: transaction.Transaction, mnemonic_phrase: str) -> transaction.SignedTransaction:
    """Sign transaction with mnemonic"""
    sk = mnemonic.to_private_key(mnemonic_phrase)
    signed_txn = txn.sign(sk)
    return signed_txn


def sign_transaction_group(txns: list, mnemonic_phrases: list):
    """Sign a group of transactions"""
    from algosdk.atomic_transaction_composer import compose_atomic_transaction
    
    signed_group = []
    for i, txn in enumerate(txns):
        sk = mnemonic.to_private_key(mnemonic_phrases[i])
        signed_txn = txn.sign(sk)
        signed_group.append(signed_txn)
    
    return signed_group
