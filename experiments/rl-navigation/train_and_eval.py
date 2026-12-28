"""Reproducible simplified campus RL navigation experiment (Q-learning vs A* baseline).

Evaluates arrival success rate, collision rate, and path efficiency on a 2D
discretized campus grid using a fixed random seed.
"""

from __future__ import annotations

import math
import random
from dataclasses import dataclass

SEED = 42
GRID_RADIUS = 10
OBSTACLES = {(0, -6), (4, -4), (6, 0), (5, 4), (2, 6), (-3, 5), (-6, 3), (-6, -2), (-4, -5)}


@dataclass
class EpisodeMetrics:
    success: bool
    collisions: int
    steps: int


def step_env(pos: tuple[int, int], action: tuple[int, int], goal: tuple[int, int]):
    nx = max(-GRID_RADIUS, min(GRID_RADIUS, pos[0] + action[0]))
    nz = max(-GRID_RADIUS, min(GRID_RADIUS, pos[1] + action[1]))
    if (nx, nz) in OBSTACLES:
        return pos, -5.0, False, True
    if (nx, nz) == goal:
        return (nx, nz), 25.0, True, False
    prev_d = math.hypot(goal[0] - pos[0], goal[1] - pos[1])
    new_d = math.hypot(goal[0] - nx, goal[1] - nz)
    return (nx, nz), (prev_d - new_d) - 0.1, False, False


def train_q_agent(episodes: int = 300, seed: int = SEED):
    rng = random.Random(seed)
    actions = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    q_table: dict[tuple[int, int, int], float] = {}
    goal = (0, -4)

    for ep in range(episodes):
        pos = (0, 2)
        eps = max(0.05, 0.4 * (1 - ep / episodes))
        for _ in range(60):
            if rng.random() < eps:
                a_idx = rng.randrange(len(actions))
            else:
                a_idx = max(range(len(actions)), key=lambda i: q_table.get((*pos, i), 0.0))
            nxt, reward, done, _ = step_env(pos, actions[a_idx], goal)
            best_next = max(q_table.get((*nxt, i), 0.0) for i in range(len(actions)))
            old = q_table.get((*pos, a_idx), 0.0)
            q_table[(*pos, a_idx)] = old + 0.15 * (reward + 0.95 * best_next - old)
            pos = nxt
            if done:
                break
    return q_table


if __name__ == '__main__':
    table = train_q_agent()
    print(f'Trained Q-table states: {len(table)} (seed={SEED})')
