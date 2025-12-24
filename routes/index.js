const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
require('dotenv').config();

// 首页路由
router.get('/', async (req, res) => {
  try {
    // 获取所有分类
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*');
    
    if (categoriesError) throw categoriesError;
    
    // 获取所有网站
    const { data: websites, error: websitesError } = await supabase
      .from('websites')
      .select('*');
    
    if (websitesError) throw websitesError;
    
    res.render('index', { categories, websites });
  } catch (error) {
    console.error('Error:', error);
    res.render('index', { categories: [], websites: [] });
  }
});

// 分类页面路由
router.get('/category/:id', async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    // 获取分类信息
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('*')
      .eq('id', categoryId)
      .single();
    
    if (categoryError) throw categoryError;
    
    // 获取该分类下的网站
    const { data: websites, error: websitesError } = await supabase
      .from('websites')
      .select('*')
      .eq('category_id', categoryId);
    
    if (websitesError) throw websitesError;
    
    res.render('category', { category, websites });
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/');
  }
});

// 登录页面路由
router.get('/login', (req, res) => {
  res.render('login');
});

// 登录处理
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 验证用户
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password', password) // 注意：实际应用中应该使用密码哈希
      .single();
    
    if (error || !user) {
      return res.render('login', { error: '邮箱或密码错误' });
    }
    
    // 保存用户信息到会话
    req.session.user = user;
    
    res.redirect('/');
  } catch (error) {
    console.error('Error:', error);
    res.render('login', { error: '登录失败' });
  }
});

// 注册页面路由
router.get('/register', (req, res) => {
  res.render('register');
});

// 注册处理
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // 检查邮箱是否已存在
    const { data: existingUser, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (existingUser) {
      return res.render('register', { error: '该邮箱已被注册' });
    }
    
    // 创建新用户
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        { username, email, password, is_admin: false } // 注意：实际应用中应该使用密码哈希
      ]);
    
    if (insertError) throw insertError;
    
    res.redirect('/login');
  } catch (error) {
    console.error('Error:', error);
    res.render('register', { error: '注册失败' });
  }
});

// 退出登录
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// 管理员身份验证中间件
function isAdmin(req, res, next) {
  if (!req.session.user || !req.session.user.is_admin) {
    return res.redirect('/');
  }
  next();
}

// 分类管理路由
router.get('/admin/categories', isAdmin, async (req, res) => {
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*');
    
    if (error) throw error;
    
    res.render('admin/categories', { categories });
  } catch (error) {
    console.error('Error:', error);
    res.render('admin/categories', { categories: [] });
  }
});

// 添加分类
router.post('/admin/categories/add', isAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    const { error } = await supabase
      .from('categories')
      .insert([{ name, description }]);
    
    if (error) throw error;
    
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/categories');
  }
});

// 编辑分类
router.get('/admin/categories/edit/:id', isAdmin, async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    const { data: category, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', categoryId)
      .single();
    
    if (error) throw error;
    
    res.render('admin/edit-category', { category });
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/categories');
  }
});

// 更新分类
router.post('/admin/categories/update/:id', isAdmin, async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { name, description } = req.body;
    
    const { error } = await supabase
      .from('categories')
      .update({ name, description })
      .eq('id', categoryId);
    
    if (error) throw error;
    
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/categories');
  }
});

// 删除分类
router.get('/admin/categories/delete/:id', isAdmin, async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId);
    
    if (error) throw error;
    
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/categories');
  }
});

// 网站管理路由
router.get('/admin/websites', isAdmin, async (req, res) => {
  try {
    // 获取所有分类
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*');
    
    if (categoriesError) throw categoriesError;
    
    // 获取所有网站，包括分类名称
    const { data: websites, error: websitesError } = await supabase
      .from('websites')
      .select(`
        *, 
        categories(name) as category_name
      `)
      .order('created_at', { ascending: false });
    
    if (websitesError) throw websitesError;
    
    res.render('admin/websites', { websites, categories, selectedCategory: '' });
  } catch (error) {
    console.error('Error:', error);
    res.render('admin/websites', { websites: [], categories: [], selectedCategory: '' });
  }
});

// 添加网站
router.post('/admin/websites/add', isAdmin, async (req, res) => {
  try {
    const { title, image_url, description, jump_url, category_id } = req.body;
    
    const { error } = await supabase
      .from('websites')
      .insert([
        { 
          title, 
          image_url, 
          description, 
          jump_url, 
          category_id, 
          created_by: req.session.user.id 
        }
      ]);
    
    if (error) throw error;
    
    res.redirect('/admin/websites');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/websites');
  }
});

// 编辑网站
router.get('/admin/websites/edit/:id', isAdmin, async (req, res) => {
  try {
    const websiteId = req.params.id;
    
    // 获取网站信息
    const { data: website, error: websiteError } = await supabase
      .from('websites')
      .select('*')
      .eq('id', websiteId)
      .single();
    
    if (websiteError) throw websiteError;
    
    // 获取所有分类
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*');
    
    if (categoriesError) throw categoriesError;
    
    res.render('admin/edit-website', { website, categories });
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/websites');
  }
});

// 更新网站
router.post('/admin/websites/update/:id', isAdmin, async (req, res) => {
  try {
    const websiteId = req.params.id;
    const { title, image_url, description, jump_url, category_id } = req.body;
    
    const { error } = await supabase
      .from('websites')
      .update({ title, image_url, description, jump_url, category_id })
      .eq('id', websiteId);
    
    if (error) throw error;
    
    res.redirect('/admin/websites');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/websites');
  }
});

// 删除网站
router.get('/admin/websites/delete/:id', isAdmin, async (req, res) => {
  try {
    const websiteId = req.params.id;
    
    const { error } = await supabase
      .from('websites')
      .delete()
      .eq('id', websiteId);
    
    if (error) throw error;
    
    res.redirect('/admin/websites');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/websites');
  }
});

// 用户管理路由
router.get('/admin/users', isAdmin, async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('*');
    
    if (error) throw error;
    
    res.render('admin/users', { users });
  } catch (error) {
    console.error('Error:', error);
    res.render('admin/users', { users: [] });
  }
});

// 编辑用户
router.get('/admin/users/edit/:id', isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    
    res.render('admin/edit-user', { user });
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/users');
  }
});

// 更新用户
router.post('/admin/users/update/:id', isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { username, email, is_admin } = req.body;
    
    const { error } = await supabase
      .from('users')
      .update({ 
        username, 
        email, 
        is_admin: is_admin === 'on' 
      })
      .eq('id', userId);
    
    if (error) throw error;
    
    res.redirect('/admin/users');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/users');
  }
});

// 删除用户
router.get('/admin/users/delete/:id', isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);
    
    if (error) throw error;
    
    res.redirect('/admin/users');
  } catch (error) {
    console.error('Error:', error);
    res.redirect('/admin/users');
  }
});

module.exports = router;