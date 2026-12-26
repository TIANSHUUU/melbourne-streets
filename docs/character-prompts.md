# 角色图 prompt

用图片模型画角色的四个角度，再按图量尺寸，在 `tools/toons.py` 里建模。

进度：四个角色都已完成。以后加新角色，照这个流程来。

## 怎么用

1. 每个角色新开一个对话，先发“正面图” prompt。菠萝要附上头像原图。
2. 正面图满意后，在**同一个对话**里依次发“侧面”“背面”“四分之三侧面”。
3. 每个角度单独一张图，不要拼在一起。
4. 画其他角色时，附上 `art/pineapple-front.png` 当画风参考。
5. 图片放进 `art/`，命名见文末。

## 1. 菠萝（主角）

附件：头像原图。

```text
Use the attached pineapple mascot as the exact character reference. Redesign it as a polished 3D cartoon game character, like a high-quality vinyl toy.

Keep: golden pineapple body with a smooth rounded egg shape, soft embossed V-shaped chevron marks, thick green leaf crown, round black sunglasses, short black eyebrows, coral blush cheeks, wide open happy smile with one row of upper teeth and a tongue, simple tube-like arms and legs in the same golden color, chunky rounded fists, white socks, orange and green running sneakers with white soles and green laces.

Proportions: body about half of the total height, leaf crown about a quarter, short legs. Leaves are thick, chunky and slightly curved, with rounded tips and no thin edges. Limbs join the body with a soft smooth transition.

Pose: neutral A-pose, standing upright, facing the camera straight on. Arms straight and held about 45 degrees away from the body, not touching it. Legs straight and slightly apart. Both feet flat. Hands empty.

View: straight front view at chest height, no perspective distortion, perfectly symmetrical.

Rendering: smooth clean surfaces, simple solid colors, soft even studio lighting. Sunglasses are solid opaque glossy black, not transparent. No outlines, no harsh shadows, no cast shadow on the ground, no motion lines, no sweat drops, no sparkles.

Image: one character only, full body, centered, filling about 80 percent of the frame with clear margin on every side. Plain pure white background. Square, highest resolution. No text, no logo, no labels.
```

## 2. 其他角度（每个角色通用）

正面图定稿后，在同一个对话里一条一条发。

侧面：

```text
Show the exact same character from a true 90-degree left side view. Keep the design, colors, proportions, size in frame, A-pose, lighting and plain background identical. Full body, one character only, no text.
```

背面：

```text
Show the exact same character directly from behind, a true 180-degree back view. Keep the design, colors, proportions, size in frame, A-pose, lighting and plain background identical. Do not show the face. Full body, one character only, no text.
```

四分之三侧面：

```text
Show the exact same character from a three-quarter front view, turned 45 degrees to the left. Keep the design, colors, proportions, size in frame, A-pose, lighting and plain background identical. Full body, one character only, no text.
```

## 3. 咖啡豆（咖啡师）

附件：定稿的菠萝正面图。

```text
Use the attached pineapple only as a style reference: same toy-like 3D cartoon finish, same tube limbs, chunky fists, sneaker shape, total height and A-pose. Create a new character for the same world: a friendly coffee bean barista.

Character: one roasted coffee bean standing upright, warm chestnut brown, smooth satin surface, full rounded oval body. The center crease of the bean is a soft curved groove that starts at the top of the head, fades out above the eyebrows, and runs down the whole back. Big glossy oval black eyes with white highlights, small eyebrows, peach blush cheeks, warm smile. Arms and legs in the same brown. Dark green barista apron with a bib, a waist tie and one plain cream front pocket. White socks, cream sneakers with green details. No leaves, no sunglasses.

Pose and view: neutral A-pose, straight front view, arms held about 45 degrees away from the body, hands empty, legs slightly apart, both feet flat, symmetrical.

Rendering: smooth clean surfaces, simple solid colors, soft even studio lighting, no outlines, no cast shadow.

Image: one character only, full body, centered, filling about 80 percent of the frame with clear margin. Plain pure white background. Square, highest resolution. No text, no logo, no labels.
```

## 4. 牛油果（路人）

附件：定稿的菠萝正面图。

```text
Use the attached pineapple only as a style reference: same toy-like 3D cartoon finish, same tube limbs, chunky fists, sneaker shape, total height and A-pose. Create a new character for the same world: a cheerful avocado out for a morning walk.

Character: half an avocado standing upright, pear-shaped, narrow at the top and wide at the bottom. The back and sides are deep green skin with a soft, slightly bumpy texture. The front is a smooth pale yellow-green cut face with a brighter green rim. A large round glossy brown pit sits in the belly like a tummy. The face is on the upper part: big glossy oval black eyes with white highlights, peach blush cheeks, small happy smile. A tiny brown stem on top. Green arms and legs. White socks, coral pink sneakers. No sunglasses.

Pose and view: neutral A-pose, straight front view, arms held about 45 degrees away from the body, hands empty, legs slightly apart, both feet flat, symmetrical.

Rendering: smooth clean surfaces, simple solid colors, soft even studio lighting, no outlines, no cast shadow.

Image: one character only, full body, centered, filling about 80 percent of the frame with clear margin. Plain pure white background. Square, highest resolution. No text, no logo, no labels.
```

## 5. 牛奶盒（路人）

附件：定稿的菠萝正面图。它是白色的，所以背景用浅灰。

```text
Use the attached pineapple only as a style reference: same toy-like 3D cartoon finish, same tube limbs, chunky fists, sneaker shape, total height and A-pose. Create a new character for the same world: a sweet, slightly shy milk carton.

Character: a classic gable-top milk carton with soft rounded edges, warm white body, sky blue top ridge, and a sky blue wave band around the bottom. A small round red screw cap on the sloped front of the roof. The face is on the front panel: big glossy oval black eyes with white highlights, pink blush cheeks, small gentle smile. Warm white arms and legs. White socks, yellow sneakers with blue details. No writing on the carton. No sunglasses.

Pose and view: neutral A-pose, straight front view, arms held about 45 degrees away from the body, hands empty, legs slightly apart, both feet flat, symmetrical.

Rendering: smooth clean surfaces, simple solid colors, soft even studio lighting, no outlines, no cast shadow.

Image: one character only, full body, centered, filling about 80 percent of the frame with clear margin. Plain flat light gray background. Square, highest resolution. No text, no logo, no labels.
```

## 收图前检查

- 手臂没有贴着身体，两腿分开。粘在一起的话，量不准尺寸，也没法单独动。
- 四个角度的配色、比例、鞋子一致。
- 整个角色都在画面里，叶尖和鞋底没有被裁掉。
- 没有地面影子、文字和水印。

不合格时可以补一句：

```text
Keep everything the same, but move both arms further away from the body so there is a clear gap of background between each arm and the body.
```

## 文件命名

放进 `art/`：

```text
pineapple-front.png   pineapple-side.png   pineapple-back.png   pineapple-34.png
barista-front.png     avocado-front.png    milk-front.png       （其余角度同理）
```
