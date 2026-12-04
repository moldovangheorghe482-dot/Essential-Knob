"""
Essential Knob Pixelarticons Bitmap Converter Service
Converts 24x24 SVG Pixelarticons into monochrome 1-bit C bitmaps (72 bytes)
matching the format in src/icons.h and src/icons.cpp.
Uses exact pixel-center point-in-polygon winding across all <path> elements.
"""

import os
import re
from typing import List, Optional, Tuple

ICON_WIDTH = 24
ICON_HEIGHT = 24
BYTES_PER_IMAGE = 72


def _point_in_subpaths(px: float, py: float, subpaths: List[List[Tuple[float, float]]], evenodd: bool = False) -> bool:
    """Evaluates SVG nonzero or evenodd fill rule at sample point (px, py)."""
    winding = 0
    crossings = 0
    for pts in subpaths:
        n = len(pts)
        if n < 3:
            continue
        for i in range(n):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % n]
            if y1 <= py:
                if y2 > py:
                    # Upward crossing
                    if (x2 - x1) * (py - y1) - (px - x1) * (y2 - y1) > 0:
                        winding += 1
                        crossings += 1
            else:
                if y2 <= py:
                    # Downward crossing
                    if (x2 - x1) * (py - y1) - (px - x1) * (y2 - y1) < 0:
                        winding -= 1
                        crossings += 1
    return (crossings % 2 == 1) if evenodd else (winding != 0)


class IconConverter:
    def __init__(self, static_icons_dir: str):
        self.icons_dir = static_icons_dir

    def parse_svg_subpaths(self, d_str: str) -> List[List[Tuple[float, float]]]:
        """Parses rectilinear/polygonal SVG path data into a list of closed polygon subpaths."""
        tokens = re.findall(r'([A-Za-z])|(-?\d+(?:\.\d+)?)', d_str)
        cmds = []
        curr_cmd = ''
        curr_args = []
        for cmd_match, num_match in tokens:
            if cmd_match:
                if curr_cmd:
                    cmds.append((curr_cmd, curr_args))
                curr_cmd = cmd_match
                curr_args = []
            else:
                curr_args.append(float(num_match))
        if curr_cmd:
            cmds.append((curr_cmd, curr_args))

        subpaths = []
        curr_pts = []
        cx, cy = 0.0, 0.0
        start_x, start_y = 0.0, 0.0

        for cmd, args in cmds:
            if cmd == 'M':
                if len(curr_pts) >= 3:
                    subpaths.append(curr_pts)
                if len(args) >= 2:
                    cx, cy = args[0], args[1]
                    start_x, start_y = cx, cy
                    curr_pts = [(cx, cy)]
                    for i in range(2, len(args) - 1, 2):
                        cx, cy = args[i], args[i + 1]
                        curr_pts.append((cx, cy))
            elif cmd == 'm':
                if len(curr_pts) >= 3:
                    subpaths.append(curr_pts)
                if len(args) >= 2:
                    cx += args[0]
                    cy += args[1]
                    start_x, start_y = cx, cy
                    curr_pts = [(cx, cy)]
                    for i in range(2, len(args) - 1, 2):
                        cx += args[i]
                        cy += args[i + 1]
                        curr_pts.append((cx, cy))
            elif cmd == 'H':
                for v in args:
                    cx = v
                    curr_pts.append((cx, cy))
            elif cmd == 'h':
                for v in args:
                    cx += v
                    curr_pts.append((cx, cy))
            elif cmd == 'V':
                for v in args:
                    cy = v
                    curr_pts.append((cx, cy))
            elif cmd == 'v':
                for v in args:
                    cy += v
                    curr_pts.append((cx, cy))
            elif cmd == 'L':
                for i in range(0, len(args) - 1, 2):
                    cx, cy = args[i], args[i + 1]
                    curr_pts.append((cx, cy))
            elif cmd == 'l':
                for i in range(0, len(args) - 1, 2):
                    cx += args[i]
                    cy += args[i + 1]
                    curr_pts.append((cx, cy))
            elif cmd in ('Z', 'z'):
                if len(curr_pts) >= 3:
                    subpaths.append(curr_pts)
                curr_pts = []
                cx, cy = start_x, start_y

        if len(curr_pts) >= 3:
            subpaths.append(curr_pts)

        return subpaths

    def svg_content_to_bitmap_bytes(self, content: str) -> Optional[List[int]]:
        """Rasterizes all <path> elements in a 24x24 SVG string into 72 bytes (1-bit)."""
        path_tags = re.findall(r'<path\b([^>]*)>', content)
        if not path_tags:
            return None

        svg_evenodd = 'fill-rule="evenodd"' in content.split('<path')[0]
        grid = [[0] * ICON_WIDTH for _ in range(ICON_HEIGHT)]

        for attrs in path_tags:
            d_match = re.search(r'\bd="([^"]+)"', attrs)
            if not d_match:
                continue
            subpaths = self.parse_svg_subpaths(d_match.group(1))
            if not subpaths:
                continue
            evenodd = svg_evenodd or ('fill-rule="evenodd"' in attrs)
            for y in range(ICON_HEIGHT):
                py = y + 0.5
                for x in range(ICON_WIDTH):
                    if grid[y][x]:
                        continue
                    if _point_in_subpaths(x + 0.5, py, subpaths, evenodd=evenodd):
                        grid[y][x] = 1

        bytes_out = []
        for y in range(ICON_HEIGHT):
            for b in range(ICON_WIDTH // 8):
                byte_val = 0
                for bit in range(8):
                    x = b * 8 + bit
                    if grid[y][x]:
                        byte_val |= (1 << (7 - bit))
                bytes_out.append(byte_val)
        return bytes_out

    def svg_to_bitmap_bytes(self, svg_filename_or_path: str) -> Optional[List[int]]:
        """Converts an SVG file into 72 bytes (24 rows x 3 bytes) 1-bit bitmap."""
        path = svg_filename_or_path
        if not os.path.isfile(path):
            clean = svg_filename_or_path.strip()
            if not clean.endswith(".svg"):
                clean += ".svg"
            candidate = os.path.join(self.icons_dir, clean)
            if os.path.isfile(candidate):
                path = candidate
            else:
                return None

        with open(path, "r", encoding="utf-8") as f:
            content = f.read()

        return self.svg_content_to_bitmap_bytes(content)

    def svg_to_hex(self, svg_filename_or_path: str) -> str:
        """Converts an SVG file into a 144-char lowercase hex string."""
        bytes_res = self.svg_to_bitmap_bytes(svg_filename_or_path)
        if not bytes_res:
            return ""
        return "".join(f"{b:02x}" for b in bytes_res)

    def generate_c_array(self, icon_name: str, bitmap_bytes: List[int]) -> str:
        """Generates standard C PROGMEM array matching icons.cpp format."""
        clean_name = re.sub(r'[^a-zA-Z0-9_]', '_', icon_name).lower()
        lines = [f"const uint8_t icon_{clean_name}_24x24[] PROGMEM = {{"]
        for r in range(ICON_HEIGHT):
            row_bytes = bitmap_bytes[r * 3 : r * 3 + 3]
            hex_str = ", ".join(f"0x{b:02X}" for b in row_bytes)
            lines.append(f"    {hex_str}, // Row {r:02d}")
        lines.append("};\n")
        return "\n".join(lines)
