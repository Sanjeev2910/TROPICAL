import os
import boto3

TABLE_NAME = os.environ.get("TABLE_NAME", "SecretSantaTable")
dynamodb = boto3.resource("dynamodb")


def get_table():
    return dynamodb.Table(TABLE_NAME)