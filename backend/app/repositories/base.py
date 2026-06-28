"""Generic async repository with standard CRUD operations."""
from __future__ import annotations

import uuid
from typing import Any, Dict, Generic, List, Optional, Type, TypeVar

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.base import Base

ModelT = TypeVar("ModelT", bound=Base)


class BaseRepository(Generic[ModelT]):
    def __init__(self, model: Type[ModelT], session: AsyncSession) -> None:
        self.model = model
        self.session = session

    async def get(self, id: uuid.UUID) -> Optional[ModelT]:
        result = await self.session.execute(select(self.model).where(self.model.id == id))
        return result.scalar_one_or_none()

    async def get_multi(
        self,
        *,
        offset: int = 0,
        limit: int = 50,
        filters: Optional[List[Any]] = None,
        order_by: Optional[Any] = None,
    ) -> tuple[List[ModelT], int]:
        q = select(self.model)
        count_q = select(func.count()).select_from(self.model)
        if filters:
            for f in filters:
                q = q.where(f)
                count_q = count_q.where(f)
        if order_by is not None:
            q = q.order_by(order_by)
        q = q.offset(offset).limit(limit)
        total = (await self.session.execute(count_q)).scalar_one()
        rows = (await self.session.execute(q)).scalars().all()
        return list(rows), total

    async def create(self, obj_in: Dict[str, Any]) -> ModelT:
        obj = self.model(**obj_in)
        self.session.add(obj)
        await self.session.flush()
        await self.session.refresh(obj)
        return obj

    async def update(self, obj: ModelT, obj_in: Dict[str, Any]) -> ModelT:
        for field, value in obj_in.items():
            setattr(obj, field, value)
        await self.session.flush()
        await self.session.refresh(obj)
        return obj

    async def delete(self, obj: ModelT) -> None:
        await self.session.delete(obj)
        await self.session.flush()
