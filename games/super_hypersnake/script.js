const canvas = document.getElementById("Screen");
const score = document.getElementById("Score");
const ctx = canvas.getContext("2d")

const keys = {};
window.addEventListener("keydown", (event) => {
	keys[event.key] = true;
})

window.addEventListener("keyup", (event) => {
	keys[event.key] = false;
})

////////
let pause = false;
let level = 90;
let save_splot = 8;

let player_position = [400,300]
let player_direction = [1,0]
let player_size = [20,20]
let player_origin_size = [20,20]
let player_speed = 5
let player_length = 30
let player_units = []
let player_color = "rgb(0,255,0)"

let apple_position = [100,100]
let apple_size = [16,16]
let apple_color = "rgb(255,0,0)"
let fake_apples = []
let fake_apple_color = "rgb(255,255,0)"

let bg_color = "rgb(0,0,255)"

function gameLoop() {
	//ui
	score.innerText = level;
	//input
	if (keys["q"]) {
		if (pause) {
			pause = false;
		} else {
			pause = true;
		}
		keys["q"] = false;
	}
	if (pause) {requestAnimationFrame(gameLoop);return;}
	if (keys["a"]) {player_direction = [player_direction[1],-player_direction[0]]; keys["a"] = false; player_size = [player_origin_size[0]*2,player_origin_size[1]*2]}
	if (keys["d"]) {player_direction = [-player_direction[1],player_direction[0]]; keys["d"] = false; player_size = [player_origin_size[0]*2,player_origin_size[1]*2]}

	//levelgimicks
	if (level >= 60) {
		save_splot = 6;
	} else if (level >= 40) {
		player_origin_size = [26,26];
		player_speed = 7;
	} else if (level >= 30) {
		player_origin_size = [24,24];
		player_speed = 6;
	}

	//physics
	if (player_units.length < player_length) {
		player_units.push([...player_position]);
	} else {
		player_units.shift();
		player_units.push([...player_position]);
	}

	player_position[0] += player_direction[0] * player_speed;
	player_position[1] += player_direction[1] * player_speed;

	if (Math.abs(player_position[0]-apple_position[0]) < player_size[0]/2 + apple_size[0]/2 && Math.abs(player_position[1]-apple_position[1]) < player_size[1]/2 + apple_size[1]/2) {
		apple_position = [Math.floor(Math.random()*800),Math.floor(Math.random()*600)];
		player_color = `rgb(${Math.floor(Math.random()*255)},${Math.floor(Math.random()*255)},${Math.floor(Math.random()*255)})`;
		bg_color = `rgb(${Math.floor(Math.random()*255)},${Math.floor(Math.random()*255)},${Math.floor(Math.random()*255)})`;
		player_length += 2;
		level += 1;
		if (level >= 10) {
			fake_apples = [];
			for (let i=0; i < (level/10)**2; i++) {
				var npos = [Math.floor(Math.random()*800),Math.floor(Math.random()*600)];
				while (Math.abs(player_position[0]-npos[0]) < player_size[0]/2 + apple_size[0]*save_splot && Math.abs(player_position[1]-npos[1]) < player_size[1]/2 + apple_size[1]*save_splot || Math.abs(apple_position[0]-npos[0]) < apple_size[0]/2 + apple_size[0]*save_splot && Math.abs(apple_position[1]-npos[1]) < apple_size[1]/2 + apple_size[1]*save_splot){
					npos = [Math.floor(Math.random()*800),Math.floor(Math.random()*600)];
				}
				fake_apples.push(npos);
			}
		}

		if (level >= 60) {
			for (let i=0; i < (level)**2; i++) {
				var npos = [Math.floor(Math.random()*800),Math.floor(Math.random()*600)];
				while (Math.abs(player_position[0]-npos[0]) < player_size[0]/2 + apple_size[0]*save_splot || Math.abs(player_position[1]-npos[1]) < player_size[1]/2 + apple_size[1]*save_splot || Math.abs(apple_position[0]-npos[0]) < apple_size[0]/2 + apple_size[0]*save_splot || Math.abs(apple_position[1]-npos[1]) < apple_size[1]/2 + apple_size[1]*save_splot){
					npos = [Math.floor(Math.random()*800),Math.floor(Math.random()*600)];
				}
				fake_apples.push(npos);
			}
		}
	}

	for (let i=0; i < fake_apples.length; i++) {
		if (Math.abs(player_position[0]-fake_apples[i][0]) < player_size[0]/2 + apple_size[0]/2 && Math.abs(player_position[1]-fake_apples[i][1]) < player_size[1]/2 + apple_size[1]/2) {
			if (level >= 10){
				level -= 10;
			} else {
				level = 0;
			}
			fake_apples = [];
			player_color = "rgb(255,0,0)";
			bg_color = "rgb(0,0,0)"
		}
	}

	//bounds
	if (player_position[0] <= 0 || player_position[0] >= 800 || player_position[1] <= 0 || player_position[1] >= 600) {
		player_direction = [player_direction[1],-player_direction[0]];
		if (level >= 20) {
			player_length += 5;
		}
	} 
	player_position[0] = Math.max(0, Math.min(800, player_position[0]));
	player_position[1] = Math.max(0, Math.min(600, player_position[1]));
	//draw

	if (player_size > player_origin_size) {
		player_size[0] -= 0.5;
		player_size[1] -= 0.5;
	}

	ctx.clearRect(0,0,canvas.width,canvas.height);
	ctx.fillStyle = bg_color;
	ctx.fillRect(0,0,canvas.width,canvas.height);
	ctx.fillStyle = player_color;
	ctx.fillRect(player_position[0]-player_size[0]/2,player_position[1]-player_size[1]/2,player_size[0],player_size[1]);

	for (let i=0; i < player_units.length; i++) {
		ctx.fillStyle = player_color;
		ctx.fillRect(player_units[i][0]-player_size[0]/2,player_units[i][1]-player_size[1]/2,player_size[0],player_size[1]);
	}

	ctx.fillStyle = apple_color;
	ctx.fillRect(apple_position[0],apple_position[1],apple_size[0],apple_size[1]);

	for (let i=0; i < fake_apples.length; i++) {
		ctx.fillStyle = fake_apple_color;
		ctx.fillRect(fake_apples[i][0],fake_apples[i][1],apple_size[0],apple_size[1])
	}

	requestAnimationFrame(gameLoop);
}
gameLoop();