const player = document.getElementById('player');
const audio = document.getElementById('audio');
const audioCtx = new AudioContext();
const track = audioCtx.createMediaElementSource(audio);
const nextTrack = document.getElementById('next');
const play = document.getElementById('play');
const prevTrack = document.getElementById('prev');
const progress = document.getElementById('player-progress');
const progressFilled = document.getElementById('player-progress-filled');
const playerCurrentTime = document.getElementById('player-time-current');
const playerDuration = document.getElementById('player-time-duration');
const playerVolume = document.querySelector('.player-volume');
const playerTitle = document.getElementById('player-title');
const playerArtist = document.getElementById('player-artist');
const playerCover = document.getElementById('player-meta-cover');

// main page
const albums = document.getElementById('albums');
const heading = document.getElementById('header');
const back = document.getElementById('back');
let playOnLoad = false;



window.addEventListener("load", () => {
let playlist = [];
let curTrack = 0;

function createYearContainer(year) {
	const yc = document.createElement('div');
	yc.className = 'albums-year';
	const p = document.createElement('p');
	p.textContent = year;
	p.className = 'albums-year-text';
	yc.appendChild(p);
	const ycFlex = document.createElement('div');
	ycFlex.className = 'albums-year-flexbox';
	yc.appendChild(ycFlex);
	albums.appendChild(yc);
	return ycFlex;
}

async function readFiles() {
	const r = await fetch("/api/bcmp/");
	const str = await r.json();
	let year = "";
	let yearsContainer = createYearContainer(year);
	str.albums.forEach((album) => { 
		if (album.year != year) {
			year = album.year;
			yearsContainer = createYearContainer(year);
		}
		// button
		const cont = document.createElement('div');
		cont.className = 'album-btn';
		// image
		const img = document.createElement('img');
		img.className = 'album-img';
		img.src = 'mu/'+album.image;
		cont.appendChild(img);
		// album
		const p = document.createElement('p');	
		p.className = 'album-txt';
		p.textContent = album.album;
		cont.appendChild(p);
		// artist
		const p2 = document.createElement('p');
		p2.className = 'album-artist';
		p2.textContent = album.artist;
		cont.appendChild(p2);
		// on press
		cont.addEventListener("click", () => {
			header.style["display"] = "none";
			albums.style["display"] = "none";
			back.style["display"] = "none";

			const details = document.createElement('div');
			details.className = "details";
			const detailsHead = document.createElement('div');
			detailsHead.className = "details-head";
			details.appendChild(detailsHead);
			const detailsImg = document.createElement('img');
			detailsImg.className = "details-img";
			detailsImg.src = 'mu/'+album.image; 
			detailsHead.appendChild(detailsImg);
			const detailsTextBox = document.createElement('div');
			detailsTextBox.className = "details-text";
			detailsHead.appendChild(detailsTextBox);
			const detailsTitle = document.createElement('h1');
			detailsTitle.className = "details-title";
			detailsTitle.textContent = album.album;
			detailsTextBox.appendChild(detailsTitle);
			const detailsArtist = document.createElement('p');
			detailsArtist.className = "details-artist";
			detailsArtist.textContent = album.artist;
			detailsTextBox.appendChild(detailsArtist);

			album.songFiles.forEach((song) => {
				const songBtn = document.createElement('div');
				songBtn.className = "details-song";
				const songTitle = document.createElement('p');
				songTitle.className = "details-song-title";
				songTitle.textContent = song.title;
				songBtn.appendChild(songTitle);
				const songDuration = document.createElement('p');
				songDuration.className = "details-song-duration";
				songDuration.textContent = new Date(song.duration * 1000).toISOString().substr(11, 8);
				songBtn.appendChild(songDuration);

				songBtn.addEventListener("click", () => {
					playlist = [];
					album.songFiles.forEach((pSong) => {playlist.push({path: 'mu/'+pSong.path, title: pSong.title, artist: album.artist});});
					curTrack = song.trackPos;
					playOnLoad = true;
					loadTrack(playlist[curTrack], false);
				});

				details.appendChild(songBtn);
			});
			const pBottom = document.createElement('div');
			pBottom.className = "padding-bottom";
			details.appendChild(pBottom);
			const backBtn = document.createElement('p');
			backBtn.className = 'backBtn';
			const backBtnText = document.createElement('a');
			backBtnText.textContent = 'Back';
			backBtn.appendChild(backBtnText);
			backBtnText.addEventListener('click', () => {
				details.remove();
				backBtn.remove();
				header.style["display"] = "inline";
				albums.style["display"] = "flex";
				back.style["display"] = "inline";
			});
			document.body.appendChild(backBtn);
			document.body.appendChild(details);
		});
		yearsContainer.appendChild(cont);
	});
	const paddingBottom = document.createElement('div');
	paddingBottom.className = 'padding-bottom';
	albums.appendChild(paddingBottom);
}
readFiles();
audio.addEventListener('loadedmetadata', () => {
	progressUpdate();
	setTimes();
});
audio.addEventListener('loadeddata', () => {
	if (playOnLoad) {
		playOnLoad = false;
		if (audioCtx.state === "suspended") {
			audioCtx.resume();
		}
		audio.play();
		play.textContent= "||";
		play.dataset.playing = "true";
	}
});

function loadTrack(trackDetails, autoplay) {
	const src = document.createElement('source');	
	src.src = trackDetails.path;
	playerTitle.textContent = trackDetails.title;
	playerArtist.textContent = trackDetails.artist;
	audio.innerHTML = '';
	audio.appendChild(src);
	audio.load();
	if (autoplay) {
		audio.play();
		play.textContent= "||";
		play.dataset.playing = "true";
	} else {
		play.textContent = "▶︎";
		play.dataset.playing = "false";
	}
}

nextTrack.addEventListener('click', () => {
	curTrack+=1;
	if (curTrack >= playlist.length) {
		curTrack = 0;
	}
	loadTrack(playlist[curTrack], true);
});
prevTrack.addEventListener('click', () => {
	curTrack -= 1;
	if (curTrack < 0) {
		curTrack = playlist.length-1;
	}
	loadTrack(playlist[curTrack], true);
});


play.addEventListener('click', () => { 
	if (audioCtx.state === "suspended") {
		audioCtx.resume();
	}
	if (play.dataset.playing === "false") {
		play.textContent= "||";
		play.dataset.playing = "true";
		audio.play();
	} else if (play.dataset.playing === "true") {
		play.dataset.playing = "false";
		audio.pause();
		play.textContent = "▶︎";
	}
});
function setTimes() {
	playerCurrentTime.textContent = new Date(audio.currentTime * 1000).toISOString().substr(11, 8);
	console.log(audio.duration);
	playerDuration.textContent = new Date(audio.duration * 1000).toISOString().substr(11, 8);
}
function progressUpdate() {
	const percent = (audio.currentTime / audio.duration) * 100;
	progressFilled.style.flexBasis = `${percent}%`;
}
audio.addEventListener('timeupdate', () => {
	if (Number.isNaN(audio.duration)) { return; }
	progressUpdate();
	setTimes();
});

audio.addEventListener('ended', () => {
	curTrack += 1;	
	if (curTrack >= playlist.length) {
		curTrack = 0;	
		progressFilled.style.flexBasis = '0%';
		playerTitle.textContent = '-';
		playerArtist.textContent = '-';
		playerCurrentTime.textContent = "00:00:00";
		playerDuration.textContent = "00:00:00";
		return;
	}
	loadTrack(playlist[curTrack], true);
});
let mouseDown = false;
function scrub(event) {
	const scrubTime = (event.offsetX / progress.offsetWidth) * audio.duration;
	audio.currentTime = scrubTime;
}
progress.addEventListener("click", scrub);
progress.addEventListener("mousedown", () => (mouseDown = true));
progress.addEventListener("mouseup", () => (mouseDown = false));
progress.addEventListener("mousemove", (e) => mouseDown && scrub(e));
progress.addEventListener("pointerdown", () => (mouseDown = true));
progress.addEventListener("pointerup", () => (mouseDown = false));
progress.addEventListener("pointermove", (e) => {mouseDown && scrub(e)});

const gainNode = audioCtx.createGain();
playerVolume.addEventListener("change", () => {
	gainNode.gain.value = playerVolume.value;
});
track.connect(gainNode).connect(audioCtx.destination);
});
