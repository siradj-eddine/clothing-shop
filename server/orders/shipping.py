"""Authoritative per-wilaya shipping rates.

The storefront shows these rates from client/lib/wilayas.ts, but the amount a
customer is charged must never be decided by the client. This module is the
server-side source of truth; orders/tests_security.py asserts the two tables
stay in sync so they cannot drift apart.
"""
import re
import unicodedata
from decimal import Decimal

# wilaya id -> (name, shipping cost in DZD)
WILAYA_SHIPPING = {
    1: ("Adrar", Decimal("800")),
    2: ("Chlef", Decimal("500")),
    3: ("Laghouat", Decimal("700")),
    4: ("Oum El Bouaghi", Decimal("600")),
    5: ("Batna", Decimal("600")),
    6: ("Béjaïa", Decimal("500")),
    7: ("Biskra", Decimal("700")),
    8: ("Béchar", Decimal("900")),
    9: ("Blida", Decimal("400")),
    10: ("Bouira", Decimal("500")),
    11: ("Tamanrasset", Decimal("1500")),
    12: ("Tébessa", Decimal("700")),
    13: ("Tlemcen", Decimal("600")),
    14: ("Tiaret", Decimal("600")),
    15: ("Tizi Ouzou", Decimal("500")),
    16: ("Algiers", Decimal("400")),
    17: ("Djelfa", Decimal("700")),
    18: ("Jijel", Decimal("500")),
    19: ("Sétif", Decimal("500")),
    20: ("Saïda", Decimal("600")),
    21: ("Skikda", Decimal("600")),
    22: ("Sidi Bel Abbès", Decimal("600")),
    23: ("Annaba", Decimal("600")),
    24: ("Guelma", Decimal("600")),
    25: ("Constantine", Decimal("400")),
    26: ("Médéa", Decimal("500")),
    27: ("Mostaganem", Decimal("600")),
    28: ("M'Sila", Decimal("600")),
    29: ("Mascara", Decimal("600")),
    30: ("Ouargla", Decimal("800")),
    31: ("Oran", Decimal("500")),
    32: ("El Bayadh", Decimal("800")),
    33: ("Illizi", Decimal("1200")),
    34: ("Bordj Bou Arréridj", Decimal("500")),
    35: ("Boumerdès", Decimal("400")),
    36: ("El Tarf", Decimal("600")),
    37: ("Tindouf", Decimal("1200")),
    38: ("Tissemsilt", Decimal("600")),
    39: ("El Oued", Decimal("800")),
    40: ("Khenchela", Decimal("700")),
    41: ("Souk Ahras", Decimal("600")),
    42: ("Tipaza", Decimal("400")),
    43: ("Mila", Decimal("600")),
    44: ("Aïn Defla", Decimal("500")),
    45: ("Naâma", Decimal("800")),
    46: ("Aïn Témouchent", Decimal("600")),
    47: ("Ghardaïa", Decimal("700")),
    48: ("Relizane", Decimal("600")),
    49: ("Timimoun", Decimal("1000")),
    50: ("Bordj Badji Mokhtar", Decimal("1500")),
    51: ("Ouled Djellal", Decimal("800")),
    52: ("Béni Abbès", Decimal("1000")),
    53: ("In Salah", Decimal("1400")),
    54: ("In Guezzam", Decimal("1600")),
    55: ("Touggourt", Decimal("800")),
    56: ("Djanet", Decimal("1500")),
    57: ("El M'Ghair", Decimal("800")),
    58: ("El Menia", Decimal("900")),
}

# Orders at or above this subtotal ship free.
FREE_SHIPPING_THRESHOLD = Decimal("10000")

# Charged when a wilaya cannot be identified at all (matches the storefront
# fallback in client/lib/wilayas.ts getShippingCost).
DEFAULT_SHIPPING_COST = Decimal("600")

MAX_SHIPPING_COST = max(cost for _name, cost in WILAYA_SHIPPING.values())


def _normalize(value):
    """Casefold, strip accents and punctuation so "Béjaïa" == "bejaia"."""
    decomposed = unicodedata.normalize("NFKD", str(value))
    stripped = "".join(c for c in decomposed if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "", stripped.lower())


_BY_NAME = {_normalize(name): wid for wid, (name, _cost) in WILAYA_SHIPPING.items()}


def get_shipping_cost(wilaya_id):
    """Return the authoritative rate for a wilaya id, or None if unknown.

    Only whole numbers (or their string form) are accepted, so a value like
    1.5 is rejected rather than silently truncated to wilaya 1.
    """
    if isinstance(wilaya_id, bool) or wilaya_id is None:
        return None
    try:
        key = int(str(wilaya_id).strip())
    except (TypeError, ValueError):
        return None
    entry = WILAYA_SHIPPING.get(key)
    return None if entry is None else entry[1]


def find_wilaya_id_in_address(address):
    """Best-effort wilaya lookup from a free-text address.

    The storefront formats the address as "<street>, <wilaya name>, Algeria",
    so an older client that does not send wilaya_id can still be priced from
    the server table instead of falling back to a client-supplied amount.
    Longest names are matched first so "Bordj Bou Arréridj" wins over "Bordj
    Badji Mokhtar"-style prefixes.
    """
    if not address:
        return None
    haystack = _normalize(address)
    best_id, best_len = None, 0
    for norm_name, wid in _BY_NAME.items():
        if norm_name and norm_name in haystack and len(norm_name) > best_len:
            best_id, best_len = wid, len(norm_name)
    return best_id


def resolve_shipping_cost(subtotal, wilaya_id=None, shipping_address=""):
    """Decide the shipping charge for an order, server-side.

    Resolution order: explicit wilaya_id, then the wilaya name embedded in the
    address, then DEFAULT_SHIPPING_COST. Free above FREE_SHIPPING_THRESHOLD.
    Returns (cost, resolved_wilaya_id).
    """
    resolved_id = None
    cost = None
    if wilaya_id is not None:
        cost = get_shipping_cost(wilaya_id)
        if cost is not None:
            resolved_id = int(str(wilaya_id).strip())
    if cost is None:
        found = find_wilaya_id_in_address(shipping_address)
        if found is not None:
            resolved_id = found
            cost = WILAYA_SHIPPING[found][1]
    if cost is None:
        cost = DEFAULT_SHIPPING_COST
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        cost = Decimal("0")
    return cost, resolved_id
