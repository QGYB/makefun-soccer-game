import { advanceBall, kick } from './ball.js';

export function setShowcase(match, shot) {
  if (shot === 'kickoff') return;
  const positions = [
    [150, 372], [384, 298], [424, 484], [698, 219], [770, 341], [710, 514], [922, 421],
    [1146, 391], [1020, 298], [1002, 469], [886, 256], [853, 378], [864, 516], [536, 389],
  ];
  match.players.forEach((player, index) => {
    [player.x, player.y] = positions[index];
  });
  match.active = match.players[6];
  match.ball.owner = match.active;
  match.belief = .68;
  match.subs = 1;
  match.score = [1, 2];
  match.seconds = 5032;
  match.phase = 'play';
  match.message = 'PASS COMPLETED';
  match.messageTime = 2;
  advanceBall(match.ball, 0);
  kick(match.ball, 237, -65, 746, 115, 'shot');
  match.active.stamina = .65;
  for (let i = 0; i < 12; i++) advanceBall(match.ball, 1 / 60);
  if (shot === 'action') return;
  if (shot === 'goal') {
    let event;
    while (!event) event = advanceBall(match.ball, 1 / 60);
    match.handleBoundary(event);
    return;
  }
  match.phase = 'fulltime';
  match.seconds = 5400;
  match.score = [3, 2];
  match.passes = 8;
  match.tackles = 4;
  match.onTarget = 5;
  match.belief = 1;
}
