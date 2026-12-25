# ISL reference data

These scripts create `src/data/islExamples.json`, the hand examples the app compares the camera with.

1. Download `Dataset.zip` from https://data.mendeley.com/datasets/2tj6c7pzfk/3 and unzip `Dataset/English/RGB` somewhere outside this project.
2. Run `node tools/isl-references/extract-server.mjs <path to RGB>` and open http://localhost:5180. The page runs MediaPipe on every photo and saves the hand points in `landmarks/`.
3. Run `node tools/isl-references/build.mjs`. It writes the reference file and prints the accuracy on photos held out from the references.
4. Restart the server from step 2 and open http://localhost:5180/sign-photos. It saves the photo learners see for each letter in `public/signs/`, cropped around the hands.

## Credit

The hand points, and the 26 cropped and resized photos in `public/signs/`, come from *A Multimodal Indian Sign Language Dataset for English and Marathi Alphabet Signs and Numerical Digits with Pose and Skin Segmentation Representations* by Hambir et al., Mendeley Data, V3, doi:10.17632/2tj6c7pzfk.3, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Limits

- The photos come from only four people in good, even light, so a webcam will be less accurate.
- The dataset does not say who is in each photo, so accuracy on completely new people cannot be measured from it.
- Only still hand shapes are compared. Movement is ignored.
