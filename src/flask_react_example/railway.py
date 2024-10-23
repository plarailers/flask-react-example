from dataclasses import dataclass
from enum import StrEnum, auto

@dataclass
class Railway:
    sections: dict[str, "Section"]
    junctions: dict[str, "Junction"]
    trains: dict[str, "Train"]

class Direction(StrEnum):
    STRAIGHT = auto()
    CURVE = auto()

class Connection(StrEnum):
    A = auto()
    B = auto()
    C = auto()

@dataclass
class Junction:
    id: str
    direction: "Direction"
    connections: dict["Connection", "Section"]

    def get_outgoing_section(self, incoming_section: "Section") -> "Section":
        if incoming_section == self.connections[Connection.A]:
            if self.direction == Direction.STRAIGHT:
                return self.connections[Connection.B]
            elif self.direction == Direction.CURVE:
                return self.connections[Connection.C]
        elif incoming_section == self.connections[Connection.B]:
            return self.connections[Connection.A]
        elif incoming_section == self.connections[Connection.C]:
            return self.connections[Connection.A]
        else:
            raise Exception()

@dataclass
class Section:
    id: str
    source: "Junction"
    target: "Junction"
    length: float

    def get_next_section(self) -> "Section":
        return self.target.get_outgoing_section(self)

@dataclass
class Train:
    id: str
    speed: float
    section: "Section"
    mileage: float

    def move_forward(self, distance: float):
        self.mileage += distance
        while self.mileage >= self.section.length:
            self.mileage -= self.section.length
            self.section = self.section.get_next_section()

def create_railway() -> "Railway":
    railway = Railway(junctions={}, sections={}, trains={})

    j0 = Junction(id="j0", direction=Direction.STRAIGHT, connections={})
    j1 = Junction(id="j1", direction=Direction.CURVE, connections={})
    railway.junctions["j0"] = j0
    railway.junctions["j1"] = j1

    s0 = Section(id="s0", source=j0, target=j1, length=40.0)
    s1 = Section(id="s1", source=j1, target=j0, length=40.0)
    s2 = Section(id="s2", source=j1, target=j0, length=40.0)
    railway.sections["s0"] = s0
    railway.sections["s1"] = s1
    railway.sections["s2"] = s2

    j0.connections[Connection.A] = s0
    j0.connections[Connection.B] = s2
    j0.connections[Connection.C] = s1
    j1.connections[Connection.A] = s0
    j1.connections[Connection.B] = s2
    j1.connections[Connection.C] = s1

    t0 = Train(id="t0", speed=0.5, section=s0, mileage=20.0)
    railway.trains["t0"] = t0
    return railway
