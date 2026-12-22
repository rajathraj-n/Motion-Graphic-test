# RackNap marketplace demo (102 s, 1280x720, 30 fps)

Open `index.html` in a browser to play it without sound. To render the video (needs Node, Playwright, Python with numpy, ffmpeg):

    python3 score.py score.wav
    node render.js frames frames 4
    ffmpeg -framerate 30 -i frames/%05d.jpg -i score.wav -vf "scale=1280:720:flags=lanczos:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest demo.mp4

- Text, timing, captions and sample products: `scenes.js`. Colours and type: `style.css`.
- The editor screens are illustrative, not captures of the real product.
- The logo is a vector redraw of the logo on racknap.com. Fonts: Montserrat and Archivo (SIL OFL).
