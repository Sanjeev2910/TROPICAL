import os
import boto3

TABLE_NAME = os.environ.get("TABLE_NAME", "SecretSantaTable")
_dynamodb = None


def get_table():
    global _dynamodb
    if _dynamodb is None:
        _dynamodb = boto3.resource("dynamodb")
    return _dynamodb.Table(TABLE_NAME)
