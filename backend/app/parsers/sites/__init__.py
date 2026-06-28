"""
Site parser registry.

Add new site parsers here:
    from .my_clinic import MyClinicParser
    REGISTRY["MyClinicParser"] = MyClinicParser
"""
from __future__ import annotations

from typing import Dict, Type

from app.parsers.base import BaseSiteParser
from .example_site import ExampleClinicParser
from .kdl_parser import KDLParser
from .gemotest_parser import GemotestParser
from .invitro_parser import InvitroParser
from .kncdiz_parser import KncdizkzParser
from .bmcudp_parser import BmcudpParser
from .stub_parsers import (
    OlympKzParser,
    HelixKzParser,
    MedelKzParser,
    AksaiClinicParser,
    MckKzParser,
)

REGISTRY: Dict[str, Type[BaseSiteParser]] = {
    ExampleClinicParser.parser_class: ExampleClinicParser,
    KDLParser.parser_class:           KDLParser,
    GemotestParser.parser_class:      GemotestParser,
    InvitroParser.parser_class:       InvitroParser,
    OlympKzParser.parser_class:       OlympKzParser,
    HelixKzParser.parser_class:       HelixKzParser,
    MedelKzParser.parser_class:       MedelKzParser,
    AksaiClinicParser.parser_class:   AksaiClinicParser,
    MckKzParser.parser_class:         MckKzParser,
    KncdizkzParser.parser_class:      KncdizkzParser,
    BmcudpParser.parser_class:        BmcudpParser,
}


def get_parser(parser_class: str) -> BaseSiteParser:
    cls = REGISTRY.get(parser_class)
    if cls is None:
        raise KeyError(f"No site parser registered for {parser_class!r}")
    return cls()
