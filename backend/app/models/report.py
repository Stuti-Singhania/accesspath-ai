from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class Report(BaseModel):
    id: UUID = Field(default_factory=uuid4)

    latitude: float

    longitude: float

    barrier_type: str

    description: str