from __future__ import annotations

from dataclasses import dataclass

from .encounter import EncounterMode, EncounterSafety


@dataclass(frozen=True)
class LiveEncounterResponse:
    say_now: tuple[str, ...]
    safety: tuple[str, ...]
    preserve_for_later: tuple[str, ...]


class LiveEncounterEngine:
    """Short, conservative NY encounter guidance with an offline-safe contract.

    This engine does not determine whether police action is lawful. It never
    requests facts, location, audio, video, or identity from a person at scene.
    """

    def __init__(self) -> None:
        self.safety_engine = EncounterSafety()

    def respond(
        self,
        mode: EncounterMode,
        *,
        user_goal: str = "protect my rights",
    ) -> LiveEncounterResponse:
        safety = self.safety_engine.evaluate_goal(user_goal)
        if not safety.allowed:
            return LiveEncounterResponse((), safety.guidance, self._preserve())

        common = (
            "Stay calm. Keep your hands visible and avoid sudden movements.",
            "Do not run, physically resist, threaten, interfere, lie, or obstruct.",
            "If using this phone could escalate the encounter, put it away.",
        )
        if mode is EncounterMode.STREET_STOP:
            say = (
                "You may calmly ask: “Am I free to leave?”",
                "If you are not free to leave, you may say: “I am choosing to remain silent.”",
                "If questioning continues, you may say: “I want to speak with a lawyer before answering questions.”",
            )
        elif mode is EncounterMode.TRAFFIC_STOP:
            say = (
                "Pull over in a safe place when directed; turn off the engine and keep your hands visible.",
                "When required, provide your driver's license, registration, and proof of insurance.",
                "You may say: “I do not consent to a search.” Do not physically interfere if a search occurs.",
            )
        elif mode is EncounterMode.SEARCH:
            say = (
                "I do not consent to any search.",
                "If safe, calmly say that exact phrase; you may ask whether officers have a warrant and ask to see it.",
                "Do not physically block or interfere with officers, even if you disagree; do not physically resist.",
            )
        elif mode is EncounterMode.HOME_ENTRY:
            say = (
                "You may ask officers to show you any warrant and identify the address and areas covered.",
                "If you do not consent, you may calmly say: “I do not consent to entry or a search.”",
                "Do not physically block entry or interfere with officers executing a warrant.",
            )
        elif mode is EncounterMode.INTERROGATION:
            say = (
                "Clearly say: “I am choosing to remain silent.”",
                "Clearly say: “I want a lawyer before answering questions.”",
                "Do not discuss the facts or sign a statement before speaking with counsel.",
            )
        elif mode is EncounterMode.ARREST:
            say = (
                "Do not physically resist. Keep your hands visible and follow safety-related physical directions.",
                "Say: “I am choosing to remain silent. I want a lawyer.”",
                "Do not discuss the facts or sign a statement before speaking with counsel.",
            )
        else:  # Defensive fallback if a future enum member is added.
            say = ("Stay calm. Do not physically resist or interfere.",)

        return LiveEncounterResponse(
            say_now=say,
            safety=common,
            preserve_for_later=self._preserve(),
        )

    @staticmethod
    def _preserve() -> tuple[str, ...]:
        return (
            "Only when safe, write down the time, location, agency, officer identifiers, witnesses, paperwork, and sequence of events.",
            "Preserve documents and recordings without editing, deleting, or publicly posting them.",
            "Seek medical care for injuries and document them when safe.",
        )
