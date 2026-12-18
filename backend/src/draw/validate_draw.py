def is_valid_pairing(member_ids, pairing, exclusions):
    if set(pairing.keys()) != set(member_ids) or set(pairing.values()) != set(member_ids):
        return False
    return all(g != r and r not in exclusions.get(g, []) for g, r in pairing.items())