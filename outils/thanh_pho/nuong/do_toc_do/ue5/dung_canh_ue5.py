# Dựng khu Ngã Sáu trong Unreal Engine 5, nướng ánh sáng, chụp 3 góc, đo thời gian.
# Cách chạy trong UE5 : mở một dự án trống (Blank, không Starter Content), bật plugin "Python Editor Script Plugin",
# rồi menu Tools > Execute Python Script... chọn tệp này. Đọc HUONG_DAN_UE5.txt trước.
# CHƯA CHẠY THỬ được trên UE5 (máy cloud không có UE5) : nếu báo lỗi, chụp cửa sổ Output Log gửi Claude.
import unreal,json,os,time,math

GIO = 7            # 7 hoặc 9
TIA = 24           # 24 (mức 1) hoặc 64 (mức 3) : UE không có đúng núm "số tia", em đổi sang độ kỹ ánh sáng dội của Lightmass
CO_DIEM = 0.10     # cỡ điểm ánh sáng, mét (10 cm)
CACH = 'nuong'     # 'nuong' = nướng sẵn bằng Lightmass (so với game) ; 'lumen' = ánh sáng tính liền từng khung hình của UE5, không nướng

H = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(H, 'canh.json'), encoding='utf-8'))
LOG = []
def ghi(*a):
    s = ' '.join(str(x) for x in a); unreal.log('[NgaSau] ' + s); LOG.append(s)

T0 = time.time()
les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
at = unreal.AssetToolsHelpers.get_asset_tools()
DICH = '/Game/NgaSau'

# 1. màn mới
les.new_level(DICH + '/NgaSau_Man')
ghi('đã tạo màn mới')

# 2. nhập FBX (tắt Interchange cho FBX để các tuỳ chọn dưới có tác dụng)
unreal.SystemLibrary.execute_console_command(None, 'Interchange.FeatureFlags.Import.FBX False')
ui = unreal.FbxImportUI()
ui.set_editor_property('import_mesh', True); ui.set_editor_property('import_as_skeletal', False)
ui.set_editor_property('import_materials', True); ui.set_editor_property('import_textures', True)
ui.set_editor_property('mesh_type_to_import', unreal.FBXImportType.FBXIT_STATIC_MESH)
sd = ui.static_mesh_import_data
sd.set_editor_property('combine_meshes', False); sd.set_editor_property('generate_lightmap_u_vs', True)
sd.set_editor_property('auto_generate_collision', False); sd.set_editor_property('import_uniform_scale', 1.0)
tk = unreal.AssetImportTask()
tk.set_editor_property('filename', os.path.join(H, 'nga_sau.fbx')); tk.set_editor_property('destination_path', DICH + '/Mesh')
tk.set_editor_property('automated', True); tk.set_editor_property('save', True); tk.set_editor_property('replace_existing', True)
tk.set_editor_property('options', ui)
t = time.time(); at.import_asset_tasks([tk]); ghi('nhập FBX', round(time.time() - t), 's')
ar = unreal.AssetRegistryHelpers.get_asset_registry()
ds = [a.get_asset() for a in ar.get_assets_by_path(DICH + '/Mesh', recursive=True)]
meshes = [a for a in ds if isinstance(a, unreal.StaticMesh)]
mats = [a for a in ds if isinstance(a, unreal.Material)]
ghi('lưới', len(meshes), 'vật liệu', len(mats))

# 3. lá cây, biển : vật liệu cắt theo kênh trong suốt (Masked), hai mặt
mel = unreal.MaterialEditingLibrary
mm = at.create_asset('M_Mask', DICH, unreal.Material, unreal.MaterialFactoryNew())
mm.set_editor_property('blend_mode', unreal.BlendMode.BLEND_MASKED); mm.set_editor_property('two_sided', True)
tp = mel.create_material_expression(mm, unreal.MaterialExpressionTextureSampleParameter2D, -400, 0); tp.set_editor_property('parameter_name', 'Anh')
mel.connect_material_property(tp, 'RGB', unreal.MaterialProperty.MP_BASE_COLOR)
mel.connect_material_property(tp, 'A', unreal.MaterialProperty.MP_OPACITY_MASK)
rg = mel.create_material_expression(mm, unreal.MaterialExpressionConstant, -400, 200); rg.set_editor_property('r', .85)
mel.connect_material_property(rg, '', unreal.MaterialProperty.MP_ROUGHNESS)
mel.recompile_material(mm)
def vat_lieu_goc(ten, anh):   # VC : màu đỉnh ; TVC : ảnh × màu đỉnh
    g = at.create_asset(ten, DICH, unreal.Material, unreal.MaterialFactoryNew())
    vc = mel.create_material_expression(g, unreal.MaterialExpressionVertexColor, -600, 0)
    if anh:
        t = mel.create_material_expression(g, unreal.MaterialExpressionTextureSampleParameter2D, -600, 250); t.set_editor_property('parameter_name', 'Anh')
        mu = mel.create_material_expression(g, unreal.MaterialExpressionMultiply, -300, 100)
        mel.connect_material_expressions(t, 'RGB', mu, 'A'); mel.connect_material_expressions(vc, '', mu, 'B')
        mel.connect_material_property(mu, '', unreal.MaterialProperty.MP_BASE_COLOR)
    else: mel.connect_material_property(vc, '', unreal.MaterialProperty.MP_BASE_COLOR)
    r = mel.create_material_expression(g, unreal.MaterialExpressionConstant, -300, 300); r.set_editor_property('r', .85)
    mel.connect_material_property(r, '', unreal.MaterialProperty.MP_ROUGHNESS); mel.recompile_material(g); return g
M_VC = vat_lieu_goc('M_VC', False); M_TVC = vat_lieu_goc('M_TVC', True)
thay = {}
for m in mats:
    n = m.get_name()
    if n.startswith('VC_') or n.startswith('TVC_'):
        mi = at.create_asset('MI_' + n, DICH + '/Mau', unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
        tx = mel.get_used_textures(m)
        mel.set_material_instance_parent(mi, M_TVC if (n.startswith('TVC_') and tx) else M_VC)
        if n.startswith('TVC_') and tx: mel.set_material_instance_texture_parameter_value(mi, 'Anh', tx[0])
        thay[n] = mi; continue
    if not m.get_name().startswith('MASK_'): 
        try: m.set_editor_property('two_sided', False)
        except Exception: pass
        continue
    tx = mel.get_used_textures(m)
    if not tx: continue
    mi = at.create_asset('MI_' + m.get_name(), DICH + '/Mask', unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
    mel.set_material_instance_parent(mi, mm); mel.set_material_instance_texture_parameter_value(mi, 'Anh', tx[0]); thay[m.get_name()] = mi
ghi('vật liệu thay (Masked, màu đỉnh)', len(thay))

# 4. độ phân giải ánh sáng nướng theo cỡ điểm, đặt lưới vào màn
S_TONG = 0
for me in meshes:
    for i, s in enumerate(me.static_materials):
        n = s.material_interface.get_name() if s.material_interface else ''
        if n in thay: me.set_material(i, thay[n])
    b = me.get_bounding_box(); e = (b.max - b.min) / 100.0   # mét
    dt = max(e.x * e.y, e.x * e.z, e.y * e.z) * 2 + 1e-3   # ước lượng diện tích mặt
    S_TONG += dt
    r = int(min(4096, max(32, math.sqrt(dt) / CO_DIEM)) // 4 * 4)
    me.set_editor_property('light_map_resolution', r)
    a = eas.spawn_actor_from_object(me, unreal.Vector(0, 0, 0))
    a.static_mesh_component.set_editor_property('mobility', unreal.ComponentMobility.STATIC)
ghi('đã đặt', len(meshes), 'vật, diện tích ước lượng', round(S_TONG), 'm²')

# 5. nắng 15/9, trời, sương nhẹ
mt = C['mat_troi'][str(GIO)]; d = mt['huong_toi_mat_troi']
di = unreal.MathLibrary.find_look_at_rotation(unreal.Vector(0, 0, 0), unreal.Vector(-d[0], -d[1], -d[2]))
nang = eas.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 3000), di)
lc = nang.light_component
lc.set_editor_property('mobility', unreal.ComponentMobility.STATIC if CACH == 'nuong' else unreal.ComponentMobility.MOVABLE)
lc.set_editor_property('intensity', 10.0); lc.set_editor_property('atmosphere_sun_light', True)
lc.set_editor_property('light_source_angle', .53)
eas.spawn_actor_from_class(unreal.SkyAtmosphere, unreal.Vector(0, 0, 0))
sk = eas.spawn_actor_from_class(unreal.SkyLight, unreal.Vector(0, 0, 500))
sk.light_component.set_editor_property('real_time_capture', CACH != 'nuong')
sk.light_component.set_editor_property('mobility', unreal.ComponentMobility.STATIC if CACH == 'nuong' else unreal.ComponentMobility.MOVABLE)
eas.spawn_actor_from_class(unreal.ExponentialHeightFog, unreal.Vector(0, 0, 0))
pp = eas.spawn_actor_from_class(unreal.PostProcessVolume, unreal.Vector(0, 0, 0)); pp.set_editor_property('unbound', True)
ps = pp.settings
ps.set_editor_property('override_dynamic_global_illumination_method', True)
ps.set_editor_property('dynamic_global_illumination_method', unreal.DynamicGlobalIlluminationMethod.NONE if CACH == 'nuong' else unreal.DynamicGlobalIlluminationMethod.LUMEN)
ps.set_editor_property('override_reflection_method', True)
ps.set_editor_property('reflection_method', unreal.ReflectionMethod.SCREEN_SPACE if CACH == 'nuong' else unreal.ReflectionMethod.LUMEN)
pp.set_editor_property('settings', ps)
ghi('mặt trời', GIO, 'giờ, cao', mt['do_cao'], '°')

# 6. nướng ánh sáng (Lightmass, chất lượng Production), đo thời gian
giay_nuong = None
if CACH == 'nuong':
    w = unreal.EditorLevelLibrary.get_editor_world().get_world_settings()
    lm = w.get_editor_property('lightmass_settings')
    lm.set_editor_property('num_indirect_lighting_bounces', 3)
    lm.set_editor_property('indirect_lighting_quality', 1.0 if TIA <= 24 else 2.7)   # ~24 tia / ~64 tia
    lm.set_editor_property('indirect_lighting_smoothness', 1.0)
    w.set_editor_property('lightmass_settings', lm)
    ghi('bắt đầu nướng Lightmass (cửa sổ Swarm Agent có thể hiện ra)...')
    t = time.time()
    try:
        les.build_light_maps(unreal.LightingBuildQuality.QUALITY_PRODUCTION, True)
        giay_nuong = round(time.time() - t, 1); ghi('NƯỚNG XONG', giay_nuong, 's')
    except Exception as ex:
        ghi('không nướng được :', ex, '— kiểm tra Project Settings > Rendering > Allow Static Lighting')

# 7. máy ảnh, chụp 3 góc (ảnh vào thư mục Saved/Screenshots của dự án)
goc = ['n1', 'n2', 'mt' + str(GIO)]
for k in goc:
    c = C['may_anh'][k]; p = unreal.Vector(*c['vi_tri']); q = unreal.Vector(*c['nhin_toi'])
    cam = eas.spawn_actor_from_class(unreal.CineCameraActor, p, unreal.MathLibrary.find_look_at_rotation(p, q))
    cc = cam.get_cine_camera_component()
    cc.set_editor_property('current_focal_length', 12.0)
    fb = cc.get_editor_property('filmback'); fb.set_editor_property('sensor_height', 2 * 12.0 * math.tan(math.radians(c['fov_doc'] / 2))); fb.set_editor_property('sensor_width', fb.sensor_height * 1.6); cc.set_editor_property('filmback', fb)
    cam.set_actor_label('May_' + k)
    unreal.AutomationLibrary.take_high_res_screenshot(1280, 800, f'ue5_{CACH}_{GIO}h_{TIA}tia_{k}.png', cam)
ghi('đã ra lệnh chụp', goc)

kq = {'cach': 'UE5 ' + CACH, 'gio': GIO, 'tia': TIA, 'co_cm': CO_DIEM * 100, 'giay_nuong': giay_nuong, 'giay_tong': round(time.time() - T0, 1), 'dien_tich_uoc_m2': round(S_TONG)}
ghi('KET_QUA', json.dumps(kq, ensure_ascii=False))
with open(os.path.join(os.path.dirname(H), 'ket_qua.txt'), 'a', encoding='utf-8') as f: f.write(time.strftime('%Y-%m-%d %H:%M ') + json.dumps(kq, ensure_ascii=False) + '\n')
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True, True)
