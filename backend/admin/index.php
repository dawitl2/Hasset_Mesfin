<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
require_once PRIVATE_ROOT . '/uploads.php';
require_once PRIVATE_ROOT . '/admin-fields.php';
send_security_headers(true); $admin=require_admin(); $sections=admin_sections(); $section=(string)($_GET['section']??'home'); if(!isset($sections[$section]))$section='home';

function flash(string $type,string $message):void{start_secure_session();$_SESSION['flash']=['type'=>$type,'message'=>$message];}
function redirect_admin(string $section,array $query=[]):never{$query=['section'=>$section]+$query;header('Location: /admin/?'.http_build_query($query));exit;}
function upload_entry(string $key):?array{if(!isset($_FILES['uploads']['error'][$key]))return null;return ['name'=>$_FILES['uploads']['name'][$key],'type'=>$_FILES['uploads']['type'][$key],'tmp_name'=>$_FILES['uploads']['tmp_name'][$key],'error'=>$_FILES['uploads']['error'][$key],'size'=>$_FILES['uploads']['size'][$key]];}
function project_image_count(int $id):int{$s=db()->prepare('SELECT COUNT(*) FROM portfolio_images WHERE project_id=?');$s->execute([$id]);return(int)$s->fetchColumn();}

if(($_SERVER['REQUEST_METHOD']??'GET')==='POST'){
 require_csrf();$action=(string)($_POST['action']??'');
 try{
  if($action==='save_content'){
   $target=(string)($_POST['section']??'');$definitions=admin_fields($target);if(!$definitions)throw new RuntimeException('This content section is not editable.');$content=load_base_content();$posted=is_array($_POST['fields']??null)?$_POST['fields']:[];
   foreach($definitions as [$path,$label,$type,$help,$required]){
    if($type==='image')continue;$value=$type==='boolean'?(isset($_POST['booleans'][$path])):($posted[$path]??'');
    if($type==='repeater'){
     $key=str_replace('.','__',$path);$repeater=is_array($_POST['repeaters'][$key]??null)?$_POST['repeaters'][$key]:[];$labels=is_array($repeater['label']??null)?$repeater['label']:[];$values=is_array($repeater['value']??null)?$repeater['value']:[];$value=[];
     foreach($labels as $index=>$itemLabel){$itemLabel=normalize_text($itemLabel,100);$itemValue=normalize_text($values[$index]??'',180);if($itemLabel===''&&$itemValue==='')continue;if($itemLabel===''||$itemValue==='')throw new RuntimeException($label.' entries need both a label and a value.');$value[]=['label'=>$itemLabel,'value'=>$itemValue];}
    }
    elseif($type==='list')$value=array_values(array_filter(array_map('trim',preg_split('/\r?\n/',(string)$value)?:[]),static fn($item)=>$item!==''));
    elseif($type!=='boolean')$value=normalize_text($value,$type==='textarea'?10000:500);
    if($required && ((in_array($type,['list','repeater'],true)&&!$value)||(!in_array($type,['list','repeater'],true)&&$value==='')))throw new RuntimeException($label.' is required.');
    if($type==='url'&&!valid_url_or_empty((string)$value))throw new RuntimeException($label.' must be a valid URL or internal path.');
    if($type==='email'&&$value!==''&&!filter_var($value,FILTER_VALIDATE_EMAIL))throw new RuntimeException($label.' must be a valid email address.');
    set_path($content,$path,$value);
   }
   foreach($definitions as [$path,$label,$type])if($type==='image'){$key=str_replace('.','__',$path);$file=upload_entry($key);if($file&&$file['error']!==UPLOAD_ERR_NO_FILE){$stored=store_uploaded_image($file,$target);set_path($content,$path,$stored);}}
   save_base_content($content,(int)$admin['id']);audit('content.updated','content',$target);flash('success','Changes saved.');redirect_admin($target);
  }
  if($action==='save_social'){
   $content=load_base_content();$links=[];$labels=['Instagram','TikTok','WhatsApp','Email'];foreach($labels as $index=>$label){$url=normalize_text($_POST['social_url'][$index]??'',500);if(!valid_url_or_empty($url))throw new RuntimeException($label.' URL is invalid.');$links[]=['label'=>$label,'url'=>$url,'visible'=>isset($_POST['social_visible'][$index])];}$content['socialLinks']=$links;save_base_content($content,(int)$admin['id']);audit('content.updated','content','social');flash('success','Social links saved.');redirect_admin('social');
  }
  if($action==='save_category'){
   $id=(int)($_POST['category_id']??0);$name=normalize_text($_POST['name']??'',100);if($name==='')throw new RuntimeException('Category name is required.');$slug=slugify(normalize_text($_POST['slug']??$name,120));$values=[$name,$slug,normalize_text($_POST['description']??'',2000),(int)($_POST['sort_order']??0),(int)isset($_POST['is_published'])];
   if($id){$s=db()->prepare('UPDATE portfolio_categories SET name=?,slug=?,description=?,sort_order=?,is_published=? WHERE id=?');$s->execute([...$values,$id]);}else{$s=db()->prepare('INSERT INTO portfolio_categories(name,slug,description,sort_order,is_published)VALUES(?,?,?,?,?)');$s->execute($values);$id=(int)db()->lastInsertId();}audit('portfolio.category_saved','category',(string)$id);flash('success','Category saved.');redirect_admin('portfolio');
  }
  if($action==='save_project'){
   $id=(int)($_POST['project_id']??0);$title=normalize_text($_POST['title']??'',180);if($title==='')throw new RuntimeException('Project title is required.');$slug=slugify(normalize_text($_POST['slug']??$title,160));$category=(int)($_POST['category_id']??0);if(!$category)throw new RuntimeException('Choose a category.');$published=isset($_POST['is_published']);if($published&&(!$id||project_image_count($id)<1))throw new RuntimeException('Save a new project as a draft, upload at least one image, then publish it.');
   $values=[$category,$slug,normalize_text($_POST['number_label']??'',20),$title,normalize_text($_POST['subtitle']??'',255),($_POST['project_kind']??'modeling')==='acting'?'acting':'modeling',normalize_text($_POST['project_date']??'',80),normalize_text($_POST['description']??'',10000),normalize_text($_POST['credits']??'',5000),normalize_text($_POST['partner_name']??'',180),normalize_text($_POST['partner_url']??'',500),normalize_text($_POST['cover_position']??'50% 50%',50),normalize_text($_POST['showreel_url']??'',500),(int)isset($_POST['is_featured']),(int)$published,(int)($_POST['sort_order']??0)];
   if(!valid_url_or_empty((string)$values[10])||!valid_url_or_empty((string)$values[12]))throw new RuntimeException('Partner and showreel links must be valid URLs.');
   if($id){$s=db()->prepare('UPDATE portfolio_projects SET category_id=?,slug=?,number_label=?,title=?,subtitle=?,project_kind=?,project_date=?,description=?,credits=?,partner_name=?,partner_url=?,cover_position=?,showreel_url=?,is_featured=?,is_published=?,sort_order=? WHERE id=?');$s->execute([...$values,$id]);}else{$s=db()->prepare('INSERT INTO portfolio_projects(category_id,slug,number_label,title,subtitle,project_kind,project_date,description,credits,partner_name,partner_url,cover_position,showreel_url,is_featured,is_published,sort_order)VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');$s->execute($values);$id=(int)db()->lastInsertId();}audit('portfolio.project_saved','project',(string)$id);flash('success','Project saved.');redirect_admin('portfolio',['project'=>$id]);
  }
  if($action==='add_images'){
   $projectId=(int)($_POST['project_id']??0);$projectCheck=db()->prepare('SELECT COUNT(*) FROM portfolio_projects WHERE id=?');$projectCheck->execute([$projectId]);if(!(int)$projectCheck->fetchColumn())throw new RuntimeException('The selected project no longer exists.');$names=$_FILES['new_images']['name']??[];$alts=array_values(array_filter(array_map('trim',preg_split('/\r?\n/',(string)($_POST['new_image_alts']??''))?:[]),static fn($v)=>$v!==''));if(!is_array($names)||!count($names))throw new RuntimeException('Choose at least one image.');if(count($alts)!==count($names))throw new RuntimeException('Provide one non-empty alt-text line for every selected image.');$order=project_image_count($projectId);$insert=db()->prepare('INSERT INTO portfolio_images(project_id,file_path,alt_text,title,caption,focal_position,is_featured,sort_order)VALUES(?,?,?,?,?,?,0,?)');
   foreach($names as $i=>$name){$file=['name'=>$name,'type'=>$_FILES['new_images']['type'][$i],'tmp_name'=>$_FILES['new_images']['tmp_name'][$i],'error'=>$_FILES['new_images']['error'][$i],'size'=>$_FILES['new_images']['size'][$i]];$path=store_uploaded_image($file,'portfolio');$title=pathinfo((string)$name,PATHINFO_FILENAME);$insert->execute([$projectId,$path,$alts[$i],$title,$title,'50% 50%',$order++]);}
   if(project_image_count($projectId)>0){$s=db()->prepare('UPDATE portfolio_projects SET cover_image_id=COALESCE(cover_image_id,(SELECT MIN(id) FROM portfolio_images WHERE project_id=?)) WHERE id=?');$s->execute([$projectId,$projectId]);}audit('portfolio.images_added','project',(string)$projectId,['count'=>count($names)]);flash('success','Images uploaded.');redirect_admin('portfolio',['project'=>$projectId]);
  }
  if($action==='update_images'){
   $projectId=(int)($_POST['project_id']??0);$ids=$_POST['image_id']??[];$update=db()->prepare('UPDATE portfolio_images SET alt_text=?,title=?,caption=?,focal_position=?,is_featured=?,sort_order=? WHERE id=? AND project_id=?');foreach($ids as $id){$id=(int)$id;$alt=normalize_text($_POST['alt_text'][$id]??'',500);if($alt==='')throw new RuntimeException('Alt text is required for every image.');$update->execute([$alt,normalize_text($_POST['image_title'][$id]??'',180),normalize_text($_POST['caption'][$id]??'',2000),normalize_text($_POST['focal_position'][$id]??'50% 50%',50),(int)isset($_POST['image_featured'][$id]),(int)($_POST['image_order'][$id]??0),$id,$projectId]);}$cover=(int)($_POST['cover_image_id']??0);if($cover){$s=db()->prepare('UPDATE portfolio_projects SET cover_image_id=? WHERE id=?');$s->execute([$cover,$projectId]);}audit('portfolio.images_updated','project',(string)$projectId);flash('success','Image details and order saved.');redirect_admin('portfolio',['project'=>$projectId]);
  }
  if($action==='delete_image'){
   $projectId=(int)($_POST['project_id']??0);$imageId=(int)($_POST['image_id']??0);if(project_image_count($projectId)<=1)throw new RuntimeException('The last required project image cannot be deleted.');$s=db()->prepare('SELECT file_path FROM portfolio_images WHERE id=? AND project_id=?');$s->execute([$imageId,$projectId]);$path=(string)$s->fetchColumn();$pdo=db();$pdo->beginTransaction();$d=$pdo->prepare('DELETE FROM portfolio_images WHERE id=? AND project_id=?');$d->execute([$imageId,$projectId]);$u=$pdo->prepare('UPDATE portfolio_projects SET cover_image_id=(SELECT MIN(id) FROM portfolio_images WHERE project_id=?) WHERE id=? AND cover_image_id=?');$u->execute([$projectId,$projectId,$imageId]);$pdo->commit();delete_managed_upload($path);audit('portfolio.image_deleted','image',(string)$imageId);flash('success','Image deleted.');redirect_admin('portfolio',['project'=>$projectId]);
  }
  if($action==='delete_project'){
   $id=(int)($_POST['project_id']??0);$s=db()->prepare('SELECT file_path FROM portfolio_images WHERE project_id=?');$s->execute([$id]);$paths=$s->fetchAll(PDO::FETCH_COLUMN);$d=db()->prepare('DELETE FROM portfolio_projects WHERE id=?');$d->execute([$id]);foreach($paths as $path)delete_managed_upload((string)$path);audit('portfolio.project_deleted','project',(string)$id);flash('success','Project deleted.');redirect_admin('portfolio');
  }
  if($action==='inquiry_status'){$id=(int)($_POST['inquiry_id']??0);$status=(string)($_POST['status']??'read');if(!in_array($status,['unread','read','archived'],true))throw new RuntimeException('Invalid inquiry status.');$s=db()->prepare('UPDATE inquiries SET status=? WHERE id=?');$s->execute([$status,$id]);audit('inquiry.status_changed','inquiry',(string)$id,['status'=>$status]);flash('success','Inquiry status updated.');redirect_admin('inquiries',['view'=>$id]);}
  if($action==='update_account'){
   $username=normalize_text($_POST['username']??'',80);$current=(string)($_POST['current_password']??'');$new=(string)($_POST['new_password']??'');$s=db()->prepare('SELECT password_hash FROM administrators WHERE id=?');$s->execute([(int)$admin['id']]);if(!password_verify($current,(string)$s->fetchColumn()))throw new RuntimeException('Current password is incorrect.');if($username==='')throw new RuntimeException('Username is required.');if($new!==''&&strlen($new)<12)throw new RuntimeException('New passwords must be at least 12 characters.');$hash=$new!==''?password_hash($new,PASSWORD_DEFAULT):null;$u=db()->prepare('UPDATE administrators SET username=?,password_hash=COALESCE(?,password_hash),force_password_change=0 WHERE id=?');$u->execute([$username,$hash,(int)$admin['id']]);audit('account.updated','administrator',(string)$admin['id'],['password_changed'=>$new!=='']);flash('success','Account settings updated.');redirect_admin('account');
  }
 }catch(Throwable $error){if(isset($pdo)&&$pdo instanceof PDO&&$pdo->inTransaction())$pdo->rollBack();flash('error',$error instanceof RuntimeException?$error->getMessage():'The change could not be saved.');redirect_admin($section,array_filter(['project'=>(int)($_POST['project_id']??0),'view'=>(int)($_POST['inquiry_id']??0)]));}
}

start_secure_session();$flash=$_SESSION['flash']??null;unset($_SESSION['flash']);$content=load_base_content();$fields=admin_fields($section);
$categories=db()->query('SELECT * FROM portfolio_categories ORDER BY sort_order,id')->fetchAll();$projects=[];$project=null;$images=[];
if($section==='portfolio'){$projects=db()->query('SELECT p.*,c.name category_name FROM portfolio_projects p JOIN portfolio_categories c ON c.id=p.category_id ORDER BY p.sort_order,p.id')->fetchAll();$projectId=(int)($_GET['project']??0);if($projectId){$s=db()->prepare('SELECT * FROM portfolio_projects WHERE id=?');$s->execute([$projectId]);$project=$s->fetch();$s=db()->prepare('SELECT * FROM portfolio_images WHERE project_id=? ORDER BY sort_order,id');$s->execute([$projectId]);$images=$s->fetchAll();}}
$inquiries=[];$inquiry=null;if($section==='inquiries'){$inquiries=db()->query('SELECT id,name,email,inquiry_type,status,created_at FROM inquiries ORDER BY created_at DESC LIMIT 250')->fetchAll();$view=(int)($_GET['view']??0);if($view){$s=db()->prepare('SELECT * FROM inquiries WHERE id=?');$s->execute([$view]);$inquiry=$s->fetch();}}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title><?=e($sections[$section]['label'])?> · Hasset CMS</title><link rel="stylesheet" href="/admin/assets/admin.css"></head><body><div class="cms-shell"><aside class="cms-sidebar"><div class="sidebar-brand"><strong>HM.</strong><span>Private<br>content studio</span></div><nav class="cms-nav"><?php foreach($sections as $key=>$item):?><a class="<?=$key===$section?'active':''?>" href="/admin/?section=<?=e($key)?>"><?=e($item['label'])?></a><?php endforeach;?></nav><form method="post" action="/admin/logout.php"><input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>"><button class="button" type="submit">Sign out</button></form></aside><main class="cms-main"><header class="cms-header"><div><button class="button secondary mobile-menu-button" data-menu type="button">Menu</button><h1><?=e($sections[$section]['label'])?></h1><p>Signed in as <?=e($admin['username'])?></p></div><span class="unsaved-badge">Unsaved changes</span></header><div class="cms-content"><?php if($flash):?><div class="notice notice--<?=e($flash['type'])?>"><?=e($flash['message'])?></div><?php endif;?><div class="section-intro"><div><h2><?=e($sections[$section]['label'])?></h2><p><?=e($sections[$section]['description'])?></p></div><a class="button secondary" href="/" target="_blank">View website ↗</a></div>

<link rel="stylesheet" href="/admin/assets/repeater.css">
<?php if($fields):?>
<form method="post" enctype="multipart/form-data" data-editor-form>
 <input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>">
 <input type="hidden" name="action" value="save_content">
 <input type="hidden" name="section" value="<?=e($section)?>">
 <div class="panel field-grid">
 <?php foreach($fields as [$path,$label,$type,$help,$required]):
  $value=get_path($content,$path,$type==='boolean'?false:'');
  $wide=in_array($type,['textarea','list','image','repeater'],true);
 ?>
  <div class="field <?=$wide?'field--wide':''?>">
   <label><?=e($label)?><?=$required?' *':''?></label>
   <small><?=e($help)?></small>
   <?php if($type==='textarea'||$type==='list'):?>
    <textarea name="fields[<?=e($path)?>]" <?=$required?'required':''?>><?=e($type==='list'?implode("\n",is_array($value)?$value:[]):$value)?></textarea>
   <?php elseif($type==='repeater'):
    $repeaterKey=str_replace('.','__',$path);
   ?>
    <div class="repeater" data-repeater>
     <div class="repeater__items" data-repeater-items>
      <?php foreach(is_array($value)?$value:[] as $item):?>
       <div class="repeater__item" data-repeater-item>
        <span class="repeater__handle" aria-hidden="true">⋮⋮</span>
        <input name="repeaters[<?=e($repeaterKey)?>][label][]" value="<?=e($item['label']??'')?>" placeholder="Label, e.g. Height" required>
        <input name="repeaters[<?=e($repeaterKey)?>][value][]" value="<?=e($item['value']??'')?>" placeholder="Value, e.g. 175 cm" required>
        <div class="repeater__actions">
         <button class="button secondary" type="button" data-move-up aria-label="Move detail up">↑</button>
         <button class="button secondary" type="button" data-move-down aria-label="Move detail down">↓</button>
         <button class="button danger" type="button" data-remove-item>Remove</button>
        </div>
       </div>
      <?php endforeach;?>
     </div>
     <button class="button secondary" type="button" data-add-item>+ Add detail</button>
     <template data-repeater-template>
      <div class="repeater__item" data-repeater-item>
       <span class="repeater__handle" aria-hidden="true">⋮⋮</span>
       <input name="repeaters[<?=e($repeaterKey)?>][label][]" placeholder="Label, e.g. Height" required>
       <input name="repeaters[<?=e($repeaterKey)?>][value][]" placeholder="Value, e.g. 175 cm" required>
       <div class="repeater__actions">
        <button class="button secondary" type="button" data-move-up aria-label="Move detail up">↑</button>
        <button class="button secondary" type="button" data-move-down aria-label="Move detail down">↓</button>
        <button class="button danger" type="button" data-remove-item>Remove</button>
       </div>
      </div>
     </template>
    </div>
   <?php elseif($type==='boolean'):?>
    <label class="check"><input type="checkbox" name="booleans[<?=e($path)?>]" value="1" <?=$value?'checked':''?>> Enabled</label>
   <?php elseif($type==='image'):?>
    <div class="image-field"><?php if($value):?><button class="thumb" type="button" data-preview="<?=e($value)?>" data-caption="<?=e($label)?>"><img src="<?=e($value)?>" alt=""></button><?php endif;?><input type="file" name="uploads[<?=e(str_replace('.','__',$path))?>]" accept="image/jpeg,image/png,image/webp"></div>
   <?php else:?>
    <input name="fields[<?=e($path)?>]" type="<?=$type==='email'?'email':'text'?>" value="<?=e($value)?>" <?=$required?'required':''?>>
   <?php endif;?>
  </div>
 <?php endforeach;?>
 </div>
 <button class="primary sticky-save" type="submit">Save changes</button>
</form>
<?php elseif($section==='social'):?><form method="post" data-editor-form><input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>"><input type="hidden" name="action" value="save_social"><div class="panel field-grid"><?php foreach($content['socialLinks'] as $i=>$social):?><div class="field field--wide"><label><?=e($social['label'])?></label><input name="social_url[<?=$i?>]" value="<?=e($social['url'])?>" placeholder="https://"><label class="check"><input type="checkbox" name="social_visible[<?=$i?>]" <?=$social['visible']?'checked':''?>> Visible publicly</label></div><?php endforeach;?></div><button class="primary sticky-save" type="submit">Save social links</button></form>
<?php elseif($section==='portfolio'):?><?php include __DIR__.'/portfolio-view.php';?>
<?php elseif($section==='inquiries'):?><?php include __DIR__.'/inquiries-view.php';?>
<?php elseif($section==='account'):?><form method="post" data-editor-form><input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>"><input type="hidden" name="action" value="update_account"><div class="panel field-grid"><div class="field"><label>Username *</label><input name="username" value="<?=e($admin['username'])?>" required></div><div class="field"><label>Current password *</label><input type="password" name="current_password" required autocomplete="current-password"></div><div class="field"><label>New password</label><small>Leave blank to keep the current password. Minimum 12 characters.</small><input type="password" name="new_password" minlength="12" autocomplete="new-password"></div></div><button class="primary sticky-save" type="submit">Update account</button></form><?php endif;?>
</div></main></div><div class="lightbox-admin" role="dialog" aria-modal="true" aria-label="Image preview"><div class="lightbox-admin__top"><span data-count></span><button type="button" data-close aria-label="Close">×</button></div><button type="button" data-prev aria-label="Previous">‹</button><div class="lightbox-admin__stage"><img alt=""></div><button type="button" data-next aria-label="Next">›</button><div class="lightbox-admin__caption"><span data-caption></span><span>Use arrow keys · Escape to close</span></div></div><script src="/admin/assets/admin.js"></script></body></html>
