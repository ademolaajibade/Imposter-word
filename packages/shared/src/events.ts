// Server → Client
export const S_SESSION = 'session';
export const S_STATE = 'state';
export const S_ERROR = 'error';

// Client → Server
export const C_ROOM_CREATE = 'room:create';
export const C_ROOM_JOIN = 'room:join';
export const C_ROOM_LEAVE = 'room:leave';
export const C_HOST_KICK = 'host:kick';
export const C_HOST_SETTINGS = 'host:settings';
export const C_HOST_START = 'host:start';
export const C_HOST_END = 'host:end';
export const C_HOST_NEXT = 'host:next';
export const C_HOST_PLAY_AGAIN = 'host:playAgain';
export const C_HOST_SKIP_WORD = 'host:skipWord';
export const C_PLAYER_READY = 'player:ready';
export const C_CLUE_SUBMIT = 'clue:submit';
export const C_VOTE_SELECT = 'vote:select';
export const C_VOTE_CONFIRM = 'vote:confirm';
export const C_GUESS_SUBMIT = 'guess:submit';
