from django.shortcuts import render
from django.http import JsonResponse
from django.conf import settings
from tinytag import TinyTag
import os

# Create your views here.
def lsAlbums(request):
    pathTrim = "../Music/"
    path = settings.BASE_DIR / pathTrim
    directories = [{"dir": os.path.join(path, n), "songFiles": [], "image": "", "year": "[NO YEAR]", "artist": "[NO ARTIST]", "album": "[NO ALBUM]"} for n in os.listdir(path) if os.path.isdir(os.path.join(path,n))]
    for directory in directories:
        directory["songFiles"] = [{"path": os.path.join(directory["dir"], song), "title": "", "duration": 0.0, "trackNumber": 0, "trackPos": 0} for song in os.listdir(directory["dir"]) if ('.mp3' in song) or ('.flac' in song) or ('.wav' in song)]       
        images = [os.path.join(directory["dir"].replace(os.path.join(settings.BASE_DIR,''), ''), img) for img in os.listdir(directory["dir"]) if ('.png' in img) or ('.jpg' in img) or ('.jpeg' in img)]
        if len(images) > 0:
            directory["image"] = images[0];
        fieldsFilled = [False, False, False];
        for song in directory["songFiles"]:
            tag : TinyTag = TinyTag.get(song["path"])
            if tag.year and not fieldsFilled[0]:
                directory["year"] = tag.year
                fieldsFilled[0] = True
            if tag.artist and not fieldsFilled[1]:
                directory["artist"] = tag.artist
                fieldsFilled[1] = True
            if tag.album and not fieldsFilled[2]:
                directory["album"] = tag.album
                fieldsFilled[2] = True

            if tag.title:
                song["title"] = tag.title;
            else:
                song["title"] = song["path"].replace(os.path.join(directory["dir"],''), '')

            if tag.duration:
                song["duration"] = tag.duration;

            if tag.track:
                song["trackNumber"] = tag.track;
            else:
                song["trackNumber"] = song["path"]
            song["path"] = song["path"].replace(os.path.join(settings.BASE_DIR, ''), '')
        directory["songFiles"].sort(key=lambda sf: sf["trackNumber"])
        directory["dir"] = directory["dir"].replace(os.path.join(settings.BASE_DIR, ''), '')
        for i in range(len(directory["songFiles"])):
            directory["songFiles"][i]["trackPos"] = i;

    directories.sort(reverse=True, key=lambda dir: dir["year"])

    return JsonResponse({"albums": directories});

