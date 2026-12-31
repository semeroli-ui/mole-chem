import LegalPage from '../components/LegalPage'

export default function Terms() {
  return (
    <LegalPage
      title="服务条款"
      subtitle="使用「摩尔 · 化学知识点题库」前请仔细阅读以下条款。"
      updatedAt="2026 年 12 月 31 日"
    >
      <section>
        <h2>一、服务说明</h2>
        <p>
          摩尔 · 化学知识点题库（以下简称「本服务」）是一个面向化学学习者的在线刷题工具，提供知识点
          卡片浏览、题目作答、即时解析、错题本、收藏与掌握度统计等功能。
        </p>
      </section>

      <section>
        <h2>二、账号与注册</h2>
        <ul>
          <li>你应提供真实、有效的注册信息，并妥善保管账号与密码。</li>
          <li>账号问题（忘记密码、注销等）可通过服务联系邮箱 soralabe@foxmail.com 联系管理员处理。</li>
          <li>注册或登录前，必须先勾选同意本条款与《隐私政策》，否则无法登录或注册。</li>
          <li>因你保管不善导致账号被他人使用，后果由你自行承担；发现异常请及时修改密码。</li>
          <li>管理员有权对违规账号进行停用或删除处理。</li>
        </ul>
      </section>

      <section>
        <h2>三、使用规范</h2>
        <ul>
          <li>不得利用本服务从事任何违法违规活动，或干扰、攻击服务正常运行。</li>
          <li>不得批量抓取题库内容用于商业用途，或冒充他人使用本服务。</li>
          <li>不得恶意注册账号、刷取答题记录或破坏系统数据。</li>
        </ul>
      </section>

      <section>
        <h2>四、内容与版权</h2>
        <p>
          题库中的知识点摘要、题目、方程式与解析由本站整理，仅供学习参考。化学内容可能因教材版本不同
          存在表述差异；若发现题目或答案错误，欢迎联系管理员更正，正式考试请以教材与任课教师讲解为准。
        </p>
      </section>

      <section>
        <h2>五、服务变更与免责</h2>
        <ul>
          <li>本服务可能因维护、升级或不可抗力因素暂停，恕不另行通知。</li>
          <li>因网络、设备或第三方服务（Cloudflare）故障造成的损失，本站不承担赔偿责任。</li>
          <li>题目与解析内容如有疏漏，以教材与老师讲解为准。</li>
        </ul>
      </section>

      <section>
        <h2>六、条款修改</h2>
        <p>
          本站有权在必要时修改本条款，修改后的条款将在本页面公布。继续使用本服务即视为接受修改后
          的条款。
        </p>
      </section>

      <section>
        <h2>七、联系我们</h2>
        <p>对本条款有任何疑问，欢迎通过服务联系邮箱联系我们：</p>
        <p>
          服务联系邮箱：
          <a href="mailto:soralabe@foxmail.com" className="text-accent underline underline-offset-2 hover:text-fg">
            soralabe@foxmail.com
          </a>
        </p>
      </section>
    </LegalPage>
  )
}
