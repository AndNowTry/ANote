from datetime import datetime
from typing import Literal
from pydantic import BaseModel, model_validator



class GetNotesParams(BaseModel):
    ids:list[int]|None = None
    search_line:str|None = None
    start_time:datetime|None = None
    end_time:datetime|None = None
    sort_by_time:bool|None = None
    sort_by_name:bool|None = None


class AddNoteParams(BaseModel):
    name:str
    description:str
    color:str
    start_time:datetime
    end_time:datetime
    important:bool = False


class ModifyNoteParams(BaseModel):
    id:int
    name:str|None = None
    description:str|None = None
    color:str|None = None
    start_time:datetime|None = None
    end_time:datetime|None = None
    important:bool|None = None

    @model_validator(mode="after")
    def check_at_least_one(self):
        if all(value is None for value in [
            self.name,
            self.description,
            self.color,
            self.start_time,
            self.end_time
        ]):
            raise ValueError("One must be indicated in (name, description, color, start_time, end_time)")
        return self


class GetHistoryParams(BaseModel):
    start_time:datetime|None = None
    end_time:datetime|None = None
    search_line:str|None = None
    sort_by:Literal["time", "name"] = "time"
    descending:bool = True


class DeleteNoteParams(BaseModel):
    id:int


class DeleteHistoryParams(BaseModel):
    id:int

