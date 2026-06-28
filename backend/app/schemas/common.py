"""Shared Pydantic types and pagination helpers."""
from __future__ import annotations

from typing import Generic, List, Optional, TypeVar

from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class OrmBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Page(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    size: int
    pages: int


def paginate(items: List[T], total: int, page: int, size: int) -> Page[T]:
    pages = max(1, (total + size - 1) // size)
    return Page(items=items, total=total, page=page, size=size, pages=pages)
